"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Download, LogOut, User } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface NavbarProps {
  variant?: "home" | "instagram" | "tiktok" | "youtube";
}

export function Navbar({ variant = "home" }: NavbarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const barStyles: Record<string, string> = {
    home: "bg-[#070b1a]/88 border-[#262b36] text-[#e8eaf0]",
    instagram: "bg-pink-950/35 border-pink-300/20 text-white",
    tiktok: "bg-black/85 border-zinc-800 text-white",
    youtube: "bg-red-700/90 border-red-400/25 text-white",
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/instagram", label: "Instagram" },
    { href: "/tiktok", label: "TikTok" },
    { href: "/youtube", label: "YouTube" },
  ];

  const isHomeStyle = variant === "home";

  return (
    <header className={`sticky top-0 z-40 h-auto border-b backdrop-blur-md ${barStyles[variant]}`}>
      <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          {isHomeStyle ? (
            <span className="font-mono-dev flex items-center gap-1.5 text-base font-bold text-[#e8eaf0]">
              Riz_Unduh
              <span className="terminal-cursor" />
            </span>
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <Download className="h-5 w-5" />
              </span>
              <span className="text-lg">RizDownloader</span>
            </>
          )}
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                  active
                    ? isHomeStyle
                      ? "bg-[#5fd38a] text-[#08130c]"
                      : "bg-white text-slate-950 shadow-sm"
                    : isHomeStyle
                      ? "text-[#a0a7b8] hover:bg-[#0e1422] hover:text-[#e8eaf0]"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/pro"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  user.is_pro
                    ? "bg-[#5fd38a] text-[#08130c]"
                    : isHomeStyle
                      ? "border border-[#262b36] bg-[#0e1422] text-[#e8eaf0] hover:border-[#5fd38a]"
                      : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <Crown className="h-3.5 w-3.5" />
                {user.is_pro ? "PRO" : "Upgrade Pro"}
              </Link>
              <span className="font-mono-dev hidden items-center gap-1 text-xs text-[#a0a7b8] sm:flex">
                <User className="h-3.5 w-3.5 text-[#5fd38a]" />
                {user.name}
              </span>
              <button
                onClick={logout}
                title="Logout"
                className={`rounded-lg p-2 transition ${
                  isHomeStyle
                    ? "border border-[#262b36] bg-[#0e1422] text-[#a0a7b8] hover:border-[#5fd38a] hover:text-[#e8eaf0]"
                    : "bg-white/10 text-white/85 hover:bg-white/20 hover:text-white"
                }`}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/pro"
                className={`font-mono-dev hidden items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex ${
                  isHomeStyle
                    ? "border border-[#262b36] bg-[#0e1422] text-[#5fd38a] hover:border-[#5fd38a]"
                    : "bg-amber-400/95 text-slate-950 hover:bg-amber-300"
                }`}
              >
                <Crown className="h-3.5 w-3.5" />
                Pro HD
              </Link>
              <Link
                href="/login"
                className={`rounded-lg px-3.5 py-1.5 text-sm font-bold transition ${
                  isHomeStyle
                    ? "bg-[#5fd38a] text-[#08130c] hover:opacity-90"
                    : "bg-white text-slate-950 hover:bg-white/90"
                }`}
              >
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile quick switcher */}
      <div className="flex items-center justify-center gap-1.5 border-t border-white/10 px-3 py-2 md:hidden">
        {navLinks.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                active
                  ? isHomeStyle
                    ? "bg-[#5fd38a] text-[#08130c]"
                    : "bg-white text-slate-950"
                  : "text-[#a0a7b8] hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
