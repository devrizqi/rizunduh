import { DownloaderWorkspace, PlatformTheme } from "@/components/DownloaderWorkspace";
import { Navbar } from "@/components/Navbar";

const youtubeTheme: PlatformTheme = {
  platform: "youtube",
  title: "YouTube Downloader",
  subtitle: "Download video YouTube & Shorts MP4 hingga 4K HD atau ekstrak audio MP3 dengan cepat.",
  placeholder: "https://www.youtube.com/watch?v=...",
  badgeText: "YouTube • Video & MP3",
  pageBg: "bg-gradient-to-b from-red-600 via-red-700 to-red-900 text-white",
  cardBg: "bg-white text-slate-900 border border-red-200",
  buttonBg: "bg-red-600 text-white hover:bg-red-700",
  accentText: "text-red-600",
  formatBtnBg: "bg-red-50 hover:bg-red-100 text-red-950 border border-red-200",
};

export default function YouTubePage() {
  return (
    <div className="min-h-screen bg-red-700">
      <Navbar variant="youtube" />
      <DownloaderWorkspace theme={youtubeTheme} />
    </div>
  );
}
