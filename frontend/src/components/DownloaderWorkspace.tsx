"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardPaste,
  Crown,
  Download,
  Film,
  Loader2,
  Lock,
  Music,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

export interface FormatOption {
  id: string;
  label: string;
  ext: string;
  type: "video" | "audio";
  pro_only: boolean;
  locked: boolean;
}

export interface VideoInfoResponse {
  platform: string;
  url: string;
  title: string;
  thumbnail?: string;
  duration?: number;
  uploader?: string;
  is_pro: boolean;
  formats: FormatOption[];
}

export interface PlatformTheme {
  platform: "instagram" | "tiktok" | "youtube";
  title: string;
  subtitle: string;
  placeholder: string;
  badgeText: string;
  pageBg: string;
  cardBg: string;
  buttonBg: string;
  accentText: string;
  formatBtnBg: string;
}

function formatDuration(seconds?: number): string {
  if (!seconds) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function DownloaderWorkspace({ theme }: { theme: PlatformTheme }) {
  const { user, token } = useAuth();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfoResponse | null>(null);
  const [showProModal, setShowProModal] = useState(false);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setUrl(text);
    } catch {
      setError("Gagal membaca clipboard. Silakan tempel link secara manual.");
    }
  };

  const handleFetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setVideoInfo(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/info", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: url.trim(), platform: theme.platform }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal mengambil informasi video.");
      }
      setVideoInfo(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fmt: FormatOption) => {
    if (fmt.locked && !user?.is_pro) {
      setShowProModal(true);
      return;
    }
    if (!videoInfo) return;

    setDownloadingId(fmt.id);
    setError(null);
    const params = new URLSearchParams({
      url: videoInfo.url,
      quality: fmt.id,
    });
    if (token) params.set("token", token);

    const downloadUrl = `/api/download?${params.toString()}`;
    try {
      const res = await fetch(downloadUrl);
      if (!res.ok) {
        let errMsg = "Gagal mengunduh media.";
        try {
          const errData = await res.json();
          if (errData?.detail) errMsg = errData.detail;
        } catch {
          // ignore non-json error body
        }
        throw new Error(errMsg);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
      const filename = match?.[1] ? decodeURIComponent(match[1]) : `rizdownloader-${fmt.id}.${fmt.ext}`;

      const blobUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengunduh media.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <main className={`min-h-[calc(100vh-64px)] px-4 py-10 sm:py-14 ${theme.pageBg}`}>
      <div className="mx-auto max-w-3xl">
        {/* Hero */}
        <div className="mb-8 text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            {theme.badgeText}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{theme.title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-90 sm:text-base">{theme.subtitle}</p>
        </div>

        {/* Input Card */}
        <div className={`rounded-3xl p-5 shadow-2xl sm:p-7 ${theme.cardBg}`}>
          <form onSubmit={handleFetchInfo} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={theme.placeholder}
                className="w-full rounded-2xl border border-slate-300/40 bg-white/95 px-4 py-3.5 pr-12 text-sm text-slate-900 placeholder-slate-400 outline-none ring-2 ring-transparent transition focus:border-white focus:ring-white/40"
              />
              <button
                type="button"
                onClick={handlePaste}
                title="Tempel Link"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <ClipboardPaste className="h-4 w-4" />
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold shadow-lg transition disabled:opacity-60 ${theme.buttonBg}`}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {loading ? "Memproses..." : "Ambil Video"}
            </button>
          </form>

          {/* Feature Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs opacity-85">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Gratis No-Watermark (s.d. 720p)
              </span>
              <span className="inline-flex items-center gap-1">
                <Music className="h-3.5 w-3.5" /> Ekstrak Audio MP3
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
              <Crown className="h-3.5 w-3.5" /> Pro: Unlock HD 1080p / 4K
            </span>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-sm text-red-100">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Video Preview & Download Options */}
        {videoInfo && (
          <div className={`mt-6 rounded-3xl p-5 shadow-2xl sm:p-7 ${theme.cardBg}`}>
            <div className="flex flex-col gap-5 sm:flex-row">
              {videoInfo.thumbnail && (
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-black/40 sm:w-56">
                  <img
                    src={videoInfo.thumbnail}
                    alt={videoInfo.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase">
                    {videoInfo.platform}
                  </span>
                  <h2 className="mt-2 line-clamp-2 text-lg font-bold leading-snug">{videoInfo.title}</h2>
                  <p className="mt-1 text-xs opacity-80">
                    Creator: {videoInfo.uploader} • Durasi: {formatDuration(videoInfo.duration)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider opacity-80">
                Pilih Format Download
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {videoInfo.formats.map((fmt) => {
                  const isLocked = fmt.locked && !user?.is_pro;
                  const isDownloading = downloadingId === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      onClick={() => handleDownload(fmt)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${theme.formatBtnBg} ${
                        isLocked ? "opacity-85 hover:opacity-100" : ""
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {fmt.type === "audio" ? (
                          <Music className="h-4 w-4 shrink-0" />
                        ) : (
                          <Film className="h-4 w-4 shrink-0" />
                        )}
                        <span>{fmt.label}</span>
                      </span>

                      <span className="flex items-center gap-1.5 text-xs">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 font-bold text-slate-950">
                            <Lock className="h-3 w-3" /> PRO
                          </span>
                        ) : isDownloading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pro Upgrade Modal */}
      {showProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-400">
              <Crown className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Unlock Download HD No-Watermark</h3>
            <p className="mt-2 text-sm text-slate-300">
              Kualitas Full HD (1080p / 2K / 4K) No-Watermark khusus untuk pengguna <strong>RizDownloader Pro</strong>.
              Silakan login dan aktifkan License Key kamu.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/pro"
                className="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-center text-sm font-bold text-slate-950 hover:bg-amber-300"
              >
                Aktivasi Pro Sekarang
              </Link>
              <button
                onClick={() => setShowProModal(false)}
                className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
