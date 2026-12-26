import { DownloaderWorkspace, PlatformTheme } from "@/components/DownloaderWorkspace";
import { Navbar } from "@/components/Navbar";

const instagramTheme: PlatformTheme = {
  platform: "instagram",
  title: "Instagram Downloader",
  subtitle: "Unduh video Reels, Post, dan ekstrak MP3 Instagram tanpa ribet dengan nuansa pink-magenta.",
  placeholder: "https://www.instagram.com/reel/...",
  badgeText: "Instagram • Reels & Video",
  pageBg: "bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-700 text-white",
  cardBg: "bg-pink-950/35 border border-pink-200/25 backdrop-blur-xl text-white",
  buttonBg: "bg-white text-pink-700 hover:bg-pink-50",
  accentText: "text-pink-200",
  formatBtnBg: "bg-white/15 hover:bg-white/25 text-white border border-white/15",
};

export default function InstagramPage() {
  return (
    <div className="min-h-screen bg-pink-600">
      <Navbar variant="instagram" />
      <DownloaderWorkspace theme={instagramTheme} />
    </div>
  );
}
