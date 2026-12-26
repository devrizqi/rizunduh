"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Crown, Instagram, Music2, Sparkles, Youtube } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const PLATFORMS = [
  {
    name: "Instagram",
    href: "/instagram",
    description: "Download Reels, Video Post, & Story Instagram kualitas jernih dengan tema khas pink-magenta.",
    badge: "Reels • Post • MP3",
    cardStyle:
      "bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-600 text-white hover:shadow-pink-500/30",
    icon: Instagram,
  },
  {
    name: "TikTok",
    href: "/tiktok",
    description: "Download video TikTok tanpa watermark + ekstrak audio MP3 dalam tampilan hitam-putih elegan.",
    badge: "No Watermark • MP3",
    cardStyle:
      "bg-gradient-to-br from-zinc-900 via-black to-zinc-950 border border-zinc-700 text-white hover:shadow-white/10",
    icon: Music2,
  },
  {
    name: "YouTube",
    href: "/youtube",
    description: "Download video YouTube & Shorts hingga 4K HD atau ubah langsung menjadi file audio MP3.",
    badge: "MP4 HD • Shorts • MP3",
    cardStyle:
      "bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white hover:shadow-red-600/30",
    icon: Youtube,
  },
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
    } else if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
      router.push("/youtube");
    } else {
      router.push("/youtube");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar variant="home" />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        {/* Hero */}
        <section className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            rizunduh.devrizqi.my.id
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
            Satu Tempat untuk Semua{" "}
            <span className="bg-gradient-to-r from-pink-400 via-white to-red-400 bg-clip-text text-transparent">
              Video Downloader
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-300 sm:text-base">
            Unduh video Instagram, TikTok tanpa watermark, dan YouTube dengan cepat. Pilih platform di bawah ini
            untuk masuk ke halaman downloader bertema khusus.
          </p>

          {/* Quick Platform Detector */}
          <form onSubmit={handleQuickRedirect} className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row">
            <input
              type="url"
              value={quickUrl}
              onChange={(e) => setQuickUrl(e.target.value)}
              placeholder="Tempel link IG / TikTok / YouTube untuk langsung diarahkan..."
              className="flex-1 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
            >
              Lanjut <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </section>

        {/* 3 Platform Cards */}
        <section className="mt-14 grid gap-6 md:grid-cols-3">
          {PLATFORMS.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.href}
                href={p.href}
                className={`group flex flex-col justify-between rounded-3xl p-7 shadow-xl transition duration-200 hover:-translate-y-1 ${p.cardStyle}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
                      {p.badge}
                    </span>
                  </div>
                  <h2 className="mt-6 text-2xl font-extrabold">{p.name} Downloader</h2>
                  <p className="mt-2 text-sm opacity-90">{p.description}</p>
                </div>

                <div className="mt-8 inline-flex items-center gap-2 text-sm font-bold">
                  Buka {p.name}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </section>

        {/* Free vs Pro Comparison */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7">
            <h3 className="text-xl font-bold">Paket Gratis (Free)</h3>
            <p className="mt-1 text-sm text-slate-400">Langsung pakai tanpa ribet untuk kebutuhan harian.</p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> Download Video No-Watermark (360p, 480p, 720p)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> Ekstrak Audio MP3 dari IG, TikTok & YouTube
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> Tanpa batas jumlah unduhan harian
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-amber-400/40 bg-gradient-to-br from-amber-500/10 to-slate-900 p-7">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xl font-bold text-amber-300">
                <Crown className="h-5 w-5" /> RizDownloader Pro
              </h3>
              <span className="rounded-full bg-amber-400 px-3 py-0.5 text-xs font-bold text-slate-950">
                HD NO-WATERMARK
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-300">Untuk kreator & kolektor yang butuh resolusi maksimal.</p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-100">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-400" /> Semua fitur Gratis + Audio MP3
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-400" /> Unlock Video Full HD 1080p, 2K (1440p) & 4K (2160p)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-400" /> No-Watermark jernih hasil merge FFmpeg server
              </li>
            </ul>
            <Link
              href="/pro"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              Aktivasi Pro / Redeem Key <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
