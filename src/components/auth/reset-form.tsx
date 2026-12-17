"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { createClient } from "@/lib/supabase/client";

export function ResetForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi password belum sama.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      const { error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) {
        setLoading(false);
        setError(exchangeError.message);
        return;
      }
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Password udah diganti
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sesi baru kamu otomatis aktif. Lanjut masuk ke ruang chat.
        </p>
        <Link
          href="/app"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink"
        >
          Masuk ke Yapping
          <ArrowRightIcon width={15} height={15} />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Reset password
      </h1>
      <p className="mt-2 text-sm text-muted">
        Masukin password baru kamu. Minimal 8 karakter.
      </p>

      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Password baru
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="minimal 8 karakter"
            autoComplete="new-password"
            className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Ulangin password
          </span>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="ulangin yang sama"
            autoComplete="new-password"
            className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
        </label>

        {error ? (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Sebentar..." : "Simpan password baru"}
          <ArrowRightIcon width={15} height={15} />
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        Ingat password lama?{" "}
        <Link href="/login" className="font-semibold text-accent">
          Masuk aja
        </Link>
      </p>
    </div>
  );
}
