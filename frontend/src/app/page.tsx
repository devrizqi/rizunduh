"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Crown, Instagram, Music2, Terminal, Youtube } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PixelNightSky } from "@/components/PixelNightSky";

const PLATFORMS = [
  {
    name: "Instagram",
    slug: "/instagram",
    tag: "IG // PINK_THEME",
    description: "Download Reels, Video Post, & ekstrak audio MP3 Instagram dalam tema pink-magenta.",
    badge: "Reels • Post • MP3",
    accentBorder: "hover:border-pink-400",
    iconColor: "text-pink-400 border-pink-400/30 bg-pink-500/10",
    icon: Instagram,
  },
  {
    name: "TikTok",
    slug: "/tiktok",
    tag: "TT // DARK_MONO",
    description: "Simpan video TikTok tanpa watermark & ekstrak MP3 dalam tampilan hitam-putih kontras.",
    badge: "No Watermark • MP3",
    accentBorder: "hover:border-white",
    iconColor: "text-white border-white/25 bg-white/10",
    icon: Music2,
  },
  {
    name: "YouTube",
    slug: "/youtube",
    tag: "YT // RED_WHITE",
    description: "Download video YouTube & Shorts hingga 4K HD atau ubah langsung menjadi audio MP3.",
    badge: "MP4 HD • Shorts • MP3",
    accentBorder: "hover:border-red-500",
    iconColor: "text-red-400 border-red-500/30 bg-red-500/10",
    icon: Youtube,
  },
];

const STATS = [
  { value: "3", label: "Platform Utama" },
  { value: "0", label: "Watermark (Gratis)" },
  { value: "4K", label: "Max Resolusi Pro" },
  { value: "MP3", label: "Audio Ekstrak" },
];

export default function HomePage() {
  const router = useRouter();
  const [quickUrl, setQuickUrl] = useState("");

  const handleQuickRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    const lower = quickUrl.toLowerCase();
    if (lower.includes("instagram.com") || lower.includes("instagr.am")) {
      router.push("/instagram");
    } else if (lower.includes("tiktok.com")) {
      router.push("/tiktok");
    } else {
      router.push("/youtube");
    }
  };

  return (
    <div className="relative min-h-screen bg-[#070b1a] text-[#e8eaf0]">
      <PixelNightSky />

      <div className="relative z-10">
        <Navbar variant="home" />

        <main className="mx-auto max-w-[1000px] px-4 py-12 sm:py-16">
          {/* Developer Portfolio Style Hero */}
          <section>
            <p className="font-mono-dev inline-flex items-center gap-2 text-xs font-medium text-[#5fd38a] sm:text-sm">
              <Terminal className="h-4 w-4" />
              &gt; rizunduh.devrizqi.my.id // multi_platform_downloader
            </p>

            <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.03em] text-[#e8eaf0] sm:text-5xl">
              RizDownloader
            </h1>

            <p className="mt-4 max-w-[620px] text-base leading-[1.65] text-[#a0a7b8]">
              Web video downloader serbaguna buatan{" "}
              <a
                href="https://devrizqi.my.id"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#5fd38a] hover:underline"
              >
                Dev_Rizqi
              </a>{" "}
              untuk mengunduh video Instagram, TikTok tanpa watermark, dan YouTube dengan cepat dalam tampilan bertema
              khas masing-masing platform.
            </p>

            <blockquote className="mt-4 border-l-2 border-[#5fd38a] pl-4 text-sm italic text-[#a0a7b8]">
              &ldquo;Satu portal cepat, bersih, dan tanpa watermark untuk simpan konten favoritmu.&rdquo;
            </blockquote>

            {/* Role / Capability Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {["Instagram Reels", "TikTok No-WM", "YouTube 4K / MP3", "Docker + FFmpeg"].map((chip) => (
                <span
                  key={chip}
                  className="font-mono-dev rounded-full border border-[#262b36] bg-[#0e1422]/90 px-3 py-1 text-xs text-[#e8eaf0]"
                >
                  {chip}
                </span>
              ))}
            </div>

            {/* Quick Link Router */}
            <form onSubmit={handleQuickRedirect} className="mt-7 flex max-w-2xl flex-col gap-2.5 sm:flex-row">
              <input
                type="url"
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder="Tempel link IG / TikTok / YouTube untuk langsung diarahkan..."
                className="flex-1 rounded-lg border border-[#262b36] bg-[#0e1422]/90 px-4 py-3 text-sm text-[#e8eaf0] placeholder-[#a0a7b8]/60 outline-none transition focus:border-[#5fd38a]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5fd38a] px-5 py-3 text-sm font-bold text-[#08130c] transition hover:-translate-y-0.5 hover:opacity-95"
              >
                Buka Downloader <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* 4-Column Portfolio Stat Grid */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#262b36] bg-[#0e1422]/90 p-4 backdrop-blur transition hover:-translate-y-1 hover:border-[#5fd38a]"
                >
                  <div className="font-mono-dev text-[1.35rem] font-bold text-[#5fd38a]">{stat.value}</div>
                  <div className="mt-0.5 text-xs text-[#a0a7b8]">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 3 Platform Cards */}
          <section className="mt-14">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-mono-dev text-xs text-[#5fd38a]">// PILIH_PLATFORM</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight">3 Downloader Bertema Khusus</h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {PLATFORMS.map((p) => {
                const Icon = p.icon;
                return (
                  <Link
                    key={p.slug}
                    href={p.slug}
                    className={`group flex flex-col justify-between rounded-xl border border-[#262b36] bg-[#0e1422]/90 p-5 backdrop-blur transition duration-200 hover:-translate-y-1 ${p.accentBorder}`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${p.iconColor}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono-dev rounded-full border border-[#262b36] bg-[#070b1a]/70 px-2.5 py-0.5 text-[11px] text-[#a0a7b8]">
                          {p.tag}
                        </span>
                      </div>

                      <h3 className="mt-5 text-lg font-extrabold text-[#e8eaf0]">{p.name} Downloader</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#a0a7b8]">{p.description}</p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#262b36] pt-3.5 text-xs font-bold text-[#5fd38a]">
                      <span className="font-mono-dev">{p.badge}</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Free vs Pro Comparison */}
          <section className="mt-14 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#262b36] bg-[#0e1422]/90 p-6 backdrop-blur">
              <p className="font-mono-dev text-xs text-[#a0a7b8]">// TIER_01</p>
              <h3 className="mt-1 text-xl font-extrabold">Paket Gratis (Free)</h3>
              <p className="mt-1 text-sm text-[#a0a7b8]">Langsung pakai tanpa login untuk kebutuhan harian.</p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#e8eaf0]">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> Video No-Watermark (360p, 480p, 720p)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> Ekstrak Audio MP3 dari IG, TikTok & YouTube
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> Tanpa batas unduhan harian
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#5fd38a]/50 bg-[#0e1422]/95 p-6 backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono-dev text-xs text-[#5fd38a]">// TIER_02</p>
                  <h3 className="mt-1 flex items-center gap-2 text-xl font-extrabold text-[#e8eaf0]">
                    <Crown className="h-5 w-5 text-[#5fd38a]" /> RizDownloader Pro
                  </h3>
                </div>
                <span className="font-mono-dev rounded-full bg-[#5fd38a] px-2.5 py-0.5 text-[11px] font-bold text-[#08130c]">
                  HD NO-WM
                </span>
              </div>
              <p className="mt-1 text-sm text-[#a0a7b8]">Untuk yang butuh resolusi Full HD & 4K super jernih.</p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#e8eaf0]">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> Semua fitur Gratis + Audio MP3
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> Unlock Video 1080p, 1440p (2K) & 2160p (4K)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#5fd38a]" /> No-Watermark hasil merge FFmpeg server
                </li>
              </ul>
              <Link
                href="/pro"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#5fd38a] px-4 py-2.5 text-sm font-bold text-[#08130c] transition hover:-translate-y-0.5 hover:opacity-95"
              >
                Aktivasi Pro / Redeem Key <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          <footer className="mt-14 border-t border-[#262b36] pt-6 text-center text-xs text-[#a0a7b8]">
            <span className="font-mono-dev">
              rizunduh.devrizqi.my.id • built with Next.js &amp; FastAPI
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
