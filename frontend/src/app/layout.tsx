import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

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
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#070b1a] font-sans text-[#e8eaf0] antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
