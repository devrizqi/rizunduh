"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Crown, KeyRound, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/lib/auth";

export default function ProPage() {
  const { user, loading: authLoading, redeemKey } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const msg = await redeemKey(code.trim());
      setMessage(msg);
      setCode("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal aktivasi key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar variant="home" />
      <main className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-3xl border border-amber-400/30 bg-slate-900 p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-400">
              <Crown className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold">RizDownloader Pro</h1>
              <p className="text-xs text-slate-400">Unlock Download Video HD 1080p / 2K / 4K No-Watermark</p>
            </div>
          </div>

          {authLoading ? (
            <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Memuat status akun...
            </div>
          ) : !user ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-5 text-center">
              <p className="text-sm text-slate-300">
                Silakan login atau buat akun terlebih dahulu untuk mengaktifkan License Key Pro.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link
                  href="/login"
                  className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-slate-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Daftar
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Status Akun ({user.email})</span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                      user.is_pro ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {user.is_pro ? "PRO AKTIF" : "FREE"}
                  </span>
                </div>
                {user.is_pro && user.pro_expires_at && (
                  <p className="mt-2 text-xs text-emerald-400">
                    Berlaku hingga: {new Date(user.pro_expires_at).toLocaleDateString("id-ID")}
                  </p>
                )}
              </div>

              <form onSubmit={handleRedeem} className="mt-6 space-y-3">
                <label className="block text-xs font-semibold uppercase text-slate-400">
                  Masukkan License Key Pro
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="RIZPRO-XXXX-XXXX-XXXX"
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-3 text-sm uppercase tracking-wider outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                    Aktifkan
                  </button>
                </div>
              </form>

              {message && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-950/70 px-3.5 py-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{message}</span>
                </div>
              )}

              {error && <p className="mt-4 rounded-xl bg-red-950/70 px-3.5 py-2.5 text-xs text-red-300">{error}</p>}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
