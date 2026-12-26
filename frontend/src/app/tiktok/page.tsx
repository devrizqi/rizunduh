import { DownloaderWorkspace, PlatformTheme } from "@/components/DownloaderWorkspace";
import { Navbar } from "@/components/Navbar";

const tiktokTheme: PlatformTheme = {
  platform: "tiktok",
  title: "TikTok Downloader",
  subtitle: "Simpan video TikTok tanpa watermark & ubah jadi MP3 dalam tampilan hitam-putih minimalis.",
  placeholder: "https://www.tiktok.com/@username/video/...",
  badgeText: "TikTok • No Watermark",
  pageBg: "bg-black text-white",
  cardBg: "bg-zinc-950 border border-zinc-800 text-white",
  buttonBg: "bg-white text-black hover:bg-zinc-200",
  accentText: "text-zinc-300",
  formatBtnBg: "bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700",
};

export default function TikTokPage() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar variant="tiktok" />
      <DownloaderWorkspace theme={tiktokTheme} />
    </div>
  );
}
