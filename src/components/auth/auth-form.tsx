"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon, LockIcon } from "@/components/ui/icons";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [demoNotice, setDemoNotice] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignup = mode === "signup";

  async function forgot() {
    setNotice(null);
    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: "Isi email dulu ya, biar link reset-nya bisa dikirim." });
      return;
    }
    setErrors({});
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setNotice(
      error ? error.message : "Link reset udah dikirim ke email kamu. Cek inbox ya.",
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (isSignup && name.trim().length < 2) next.name = "Nama minimal 2 karakter.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Email-nya belum valid.";
    if (password.length < 8) next.password = "Password minimal 8 karakter.";
    setErrors(next);
    setNotice(null);
    if (Object.keys(next).length > 0) return;

    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const result = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username: name.trim(), avatar_color: "#a83a14" },
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (result.error) {
      setErrors({ form: result.error.message });
      return;
    }
    if (isSignup && !result.data.session) {
      setNotice("Akun kebuat. Cek email kamu buat konfirmasi, terus masuk di sini.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        {isSignup ? "Bikin akun Yapping" : "Masuk ke Yapping"}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {isSignup
          ? "Gratis, no kartu. Langsung yapping sama circle."
          : "Balik ke circle, lanjutin obrolan."}
      </p>

      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        {isSignup ? (
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Nama tampilan
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="misal: rexa"
              autoComplete="nickname"
              aria-invalid={Boolean(errors.name)}
              className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
            />
            {errors.name ? (
              <span className="text-xs text-danger">{errors.name}</span>
            ) : null}
          </label>
        ) : null}

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Email
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          {errors.email ? (
            <span className="text-xs text-danger">{errors.email}</span>
          ) : null}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted">
            Password
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="normal-case tracking-normal text-accent"
            >
              {showPassword ? "sembunyiin" : "lihat"}
            </button>
          </span>
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="minimal 8 karakter"
            autoComplete={isSignup ? "new-password" : "current-password"}
            aria-invalid={Boolean(errors.password)}
            className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          {errors.password ? (
            <span className="text-xs text-danger">{errors.password}</span>
          ) : null}
        </label>

        {!isSignup ? (
          <button
            type="button"
            onClick={() => void forgot()}
            className="-mt-1 self-end text-xs text-muted transition-colors hover:text-accent"
          >
            lupa password?
          </button>
        ) : null}

        {errors.form ? (
          <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {errors.form}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Sebentar..." : isSignup ? "Gas bikin akun" : "Gas masuk"}
          <ArrowRightIcon width={15} height={15} />
        </button>
      </form>

      {notice ? (
        <p className="mt-4 rounded-xl border border-line bg-panel px-3 py-2 text-xs text-muted">
          {notice}
        </p>
      ) : null}

      {demoNotice ? (
        <div className="mt-4 rounded-xl border border-line bg-panel p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <LockIcon width={15} height={15} className="text-accent" />
            Supabase belum dikonfigurasi di build ini
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Form-nya udah jalan, tapi koneksi database belum diset. Sementara
            itu kamu bisa kepo ruang chat dulu.
          </p>
          <Link
            href="/app"
            className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-accent-ink"
          >
            Kepo ruang chat
            <ArrowRightIcon width={13} height={13} />
          </Link>
        </div>
      ) : null}

      <p className="mt-6 text-center text-xs text-muted">
        {isSignup ? "Udah punya akun? " : "Belum punya akun? "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-accent"
        >
          {isSignup ? "Masuk" : "Daftar gratis"}
        </Link>
      </p>
    </div>
  );
}
