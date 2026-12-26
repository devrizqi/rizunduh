import asyncio
import logging
import shutil
import time
import uuid
from pathlib import Path
from typing import Optional
from urllib.parse import urlparse

import yt_dlp
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.auth import get_optional_user
from app.config import CLEANUP_INTERVAL_SECONDS, CLEANUP_MAX_AGE_SECONDS, COOKIES_FILE, TEMP_DIR
from app.database import is_user_pro

logger = logging.getLogger("rizdownloader")
router = APIRouter(prefix="/api", tags=["downloader"])

PRO_QUALITIES = {"1080p", "1440p", "2160p"}
QUALITY_HEIGHT_MAP = {
    "360p": 360,
    "480p": 480,
    "720p": 720,
    "1080p": 1080,
    "1440p": 1440,
    "2160p": 2160,
}

SUPPORTED_HOSTS = {
    "instagram": ("instagram.com", "instagr.am"),
    "tiktok": ("tiktok.com", "vt.tiktok.com", "vm.tiktok.com"),
    "youtube": ("youtube.com", "youtu.be", "youtube-nocookie.com"),
}


class VideoInfoRequest(BaseModel):
    url: str = Field(min_length=8, max_length=2048)
    platform: Optional[str] = None


def detect_platform(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="URL tidak valid. Pastikan diawali http:// atau https://",
        )
    host = parsed.netloc.lower().lstrip("www.")
    for platform, domains in SUPPORTED_HOSTS.items():
        if any(host == d or host.endswith("." + d) for d in domains):
            return platform
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Platform tidak didukung. Gunakan link Instagram, TikTok, atau YouTube.",
    )


def _base_ydl_opts(work_dir: Optional[Path] = None) -> dict:
    extractor_args: dict = {
        "youtubepot-bgutilhttp": {
            "base_url": ["http://pot-provider:4416"],
        }
    }
    opts: dict = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "extractor_args": extractor_args,
    }
    cookies_path = Path(COOKIES_FILE)
    if cookies_path.is_file() and cookies_path.stat().st_size > 0:
        # Copy cookies per job so yt-dlp never overwrites or corrupts /data/cookies.txt
        if work_dir is not None:
            work_dir.mkdir(parents=True, exist_ok=True)
            temp_cookie = work_dir / "cookies.txt"
            shutil.copy2(cookies_path, temp_cookie)
            opts["cookiefile"] = str(temp_cookie)
        else:
            opts["cookiefile"] = str(cookies_path)
    else:
        extractor_args["youtube"] = {
            "player_client": ["mweb", "android_vr", "ios", "tv", "web"],
        }
    return opts


def _extract_info_sync(url: str) -> dict:
    temp_info_dir = TEMP_DIR / f"info_{uuid.uuid4()}"
    try:
        ydl_opts = {
            **_base_ydl_opts(temp_info_dir),
            "skip_download": True,
            "check_formats": False,
            "ignore_no_formats_error": True,
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            return ydl.extract_info(url, download=False)
    finally:
        shutil.rmtree(temp_info_dir, ignore_errors=True)


def _build_format_options(info: dict, is_pro: bool) -> list[dict]:
    heights = set()
    for fmt in info.get("formats") or []:
        h = fmt.get("height")
        if isinstance(h, int) and h > 0:
            heights.add(h)

    max_height = max(heights) if heights else 1080
    options = []

    for label, target_h in QUALITY_HEIGHT_MAP.items():
        # Always offer up to 720p; offer 1080p+ if source supports it or unknown
        if target_h <= 720 or target_h <= max_height or not heights:
            is_hd_pro = label in PRO_QUALITIES
            options.append(
                {
                    "id": label,
                    "label": f"Video {label} (No Watermark)" if not is_hd_pro else f"Video {label} HD (No Watermark)",
                    "ext": "mp4",
                    "type": "video",
                    "pro_only": is_hd_pro,
                    "locked": is_hd_pro and not is_pro,
                }
            )

    options.append(
        {
            "id": "mp3",
            "label": "Audio MP3 (High Quality)",
            "ext": "mp3",
            "type": "audio",
            "pro_only": False,
            "locked": False,
        }
    )
    return options


@router.post("/info")
async def get_video_info(body: VideoInfoRequest, user=Depends(get_optional_user)):
    detected = detect_platform(body.url)
    if body.platform and body.platform in SUPPORTED_HOSTS and body.platform != detected:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Link ini terdeteksi sebagai {detected.title()}, bukan {body.platform.title()}.",
        )

    is_pro = is_user_pro(user)
    try:
        info = await asyncio.to_thread(_extract_info_sync, body.url.strip())
    except Exception as exc:
        err_str = str(exc)
        logger.warning("yt-dlp info error for %s: %s", body.url, exc)
        if "Sign in to confirm" in err_str or "not a bot" in err_str:
            detail = "YouTube meminta verifikasi akun/cookies pada IP server ini. Pasang cookies.txt di volume /data/cookies.txt."
        else:
            detail = "Gagal mengambil informasi video. Pastikan link bersifat publik dan valid."
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=detail,
        )

    return {
        "platform": detected,
        "url": body.url.strip(),
        "title": info.get("title") or "RizDownloader Video",
        "thumbnail": info.get("thumbnail"),
        "duration": info.get("duration"),
        "uploader": info.get("uploader") or info.get("channel") or "Creator",
        "is_pro": is_pro,
        "formats": _build_format_options(info, is_pro),
    }


def _download_media_sync(url: str, quality: str, job_dir: Path) -> Path:
    job_dir.mkdir(parents=True, exist_ok=True)
    out_template = str(job_dir / "%(title).70s.%(ext)s")

    if quality == "mp3":
        ydl_opts = {
            **_base_ydl_opts(job_dir),
            "format": "bestaudio/best",
            "outtmpl": out_template,
            "postprocessors": [
                {
                    "key": "FFmpegExtractAudio",
                    "preferredcodec": "mp3",
                    "preferredquality": "192",
                }
            ],
        }
    else:
        max_h = QUALITY_HEIGHT_MAP.get(quality, 720)
        ydl_opts = {
            **_base_ydl_opts(job_dir),
            "format": (
                f"bestvideo[height<={max_h}][ext=mp4]+bestaudio[ext=m4a]/"
                f"bestvideo[width<={max_h}][ext=mp4]+bestaudio[ext=m4a]/"
                f"bestvideo[height<={max_h}]+bestaudio/"
                f"bestvideo[width<={max_h}]+bestaudio/"
                f"best[height<={max_h}]/best[width<={max_h}]/best"
            ),
            "merge_output_format": "mp4",
            "outtmpl": out_template,
        }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    files = [p for p in job_dir.iterdir() if p.is_file() and p.name != "cookies.txt"]
    if not files:
        raise RuntimeError("No output file produced by yt-dlp.")
    return files[0]


def _cleanup_job_dir(job_dir: Path) -> None:
    shutil.rmtree(job_dir, ignore_errors=True)


@router.get("/download")
async def download_media(
    background_tasks: BackgroundTasks,
    url: str = Query(..., min_length=8, max_length=2048),
    quality: str = Query(default="720p"),
    user=Depends(get_optional_user),
):
    detect_platform(url)
    if quality != "mp3" and quality not in QUALITY_HEIGHT_MAP:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Format kualitas tidak valid.")

    is_pro = is_user_pro(user)
    if quality in PRO_QUALITIES and not is_pro:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Kualitas HD (1080p+) khusus untuk pengguna Pro Subscription. Silakan login dan aktivasi Pro.",
        )

    job_dir = TEMP_DIR / str(uuid.uuid4())
    try:
        file_path = await asyncio.to_thread(_download_media_sync, url.strip(), quality, job_dir)
    except Exception as exc:
        _cleanup_job_dir(job_dir)
        err_str = str(exc)
        logger.warning("yt-dlp download error for %s (%s): %s", url, quality, exc)
        if "Sign in to confirm" in err_str or "not a bot" in err_str:
            detail = "YouTube meminta verifikasi cookies baru. Silakan perbarui /data/cookies.txt dari Incognito."
        else:
            detail = "Gagal mengunduh media. Coba kualitas lain atau pastikan video dapat diakses publik."
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=detail,
        )

    background_tasks.add_task(_cleanup_job_dir, job_dir)
    media_type = "audio/mpeg" if quality == "mp3" else "video/mp4"
    return FileResponse(
        path=str(file_path),
        media_type=media_type,
        filename=file_path.name,
    )


async def periodic_temp_cleanup() -> None:
    """Periodically remove temp download folders older than 15 minutes."""
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    while True:
        try:
            now = time.time()
            for entry in TEMP_DIR.iterdir():
                try:
                    age = now - entry.stat().st_mtime
                    if age > CLEANUP_MAX_AGE_SECONDS:
                        if entry.is_dir():
                            shutil.rmtree(entry, ignore_errors=True)
                        else:
                            entry.unlink(missing_ok=True)
                except OSError:
                    pass
        except Exception as exc:
            logger.error("Temp cleanup error: %s", exc)
        await asyncio.sleep(CLEANUP_INTERVAL_SECONDS)
