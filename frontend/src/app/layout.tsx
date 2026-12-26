import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";

export const metadata: Metadata = {
  title: "RizDownloader — Video Downloader Instagram, TikTok & YouTube",
  description:
    "Download video Instagram, TikTok tanpa watermark, dan YouTube MP4 HD atau MP3 dengan cepat di rizunduh.devrizqi.my.id",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-950 text-white antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
