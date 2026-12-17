"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
} from "@/components/ui/icons";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Mode = "login" | "signup";

const USERNAME_RE = /^[a-z0-9_.-]{2,24}$/;

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.35.78 1.05.78 2.12v3.14c0 .31.21.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

// Error dari Supabase datang dalam bahasa Inggris; terjemahkan yang umum
// biar voice-nya tetap Indonesia.
function humanizeAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Email ini udah terdaftar. Coba masuk aja.";
  if (m.includes("invalid login credentials"))
    return "Email/username atau password salah. Coba lagi.";
  if (m.includes("email not confirmed"))
    return "Email belum dikonfirmasi. Cek inbox kamu dulu ya.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Kelamaan nyoba. Tunggu sebentar terus coba lagi.";
  if (m.includes("password"))
    return "Password-nya belum memenuhi syarat. Minimal 8 karakter.";
  return "Ada yang gagal. Coba lagi ya.";
}

export function AuthForm({
  mode,
  initialNotice,
}: {
  mode: Mode;
  initialNotice?: string | null;
}) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(initialNotice ?? null);
  const [demoNotice, setDemoNotice] = useState(false);

  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "github" | null>(
    null,
  );
  const [retryAfter, setRetryAfter] = useState(0);

  const [usernameCheck, setUsernameCheck] = useState<{
    username: string;
    available: boolean | null;
  }>({ username: "", available: null });

  const normalizedUsername = username.trim().toLowerCase();
  const usernameValid = USERNAME_RE.test(normalizedUsername);
  const usernameChecked = usernameCheck.username === normalizedUsername;
  const usernameAvailable =
    usernameValid && usernameChecked ? usernameCheck.available : null;
  const usernameChecking = usernameValid && !usernameChecked;
  const locked = retryAfter > 0;

  useEffect(() => {
    if (!locked) return;
    const timer = window.setInterval(() => {
      setRetryAfter((seconds) => (seconds <= 1 ? 0 : seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [locked]);

  useEffect(() => {
    if (!isSignup || !usernameValid) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const { data, error } = await createClient().rpc("username_available", {
        p_username: normalizedUsername,
      });
      if (!active) return;
      setUsernameCheck({
        username: normalizedUsername,
        available: error ? null : Boolean(data),
      });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isSignup, normalizedUsername, usernameValid]);

  async function oauth(provider: "google" | "github") {
    setErrors({});
    setNotice(null);
    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      return;
    }
    setOauthLoading(provider);
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/app`,
      },
    });
    if (error) {
      setOauthLoading(null);
      setErrors({
        form: "Provider itu belum aktif. Cek konfigurasi OAuth dulu ya.",
      });
    }
  }

  async function forgot() {
    setNotice(null);
    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      setErrors({
        identifier: "Isi email kamu dulu, biar link reset-nya bisa dikirim.",
      });
      return;
    }
    setErrors({});
    const { error } = await createClient().auth.resetPasswordForEmail(
      identifier,
      { redirectTo: `${window.location.origin}/reset-password` },
    );
    setNotice(
      error
        ? humanizeAuthError(error.message)
        : "Link reset udah dikirim ke email kamu. Cek inbox ya.",
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked) return;

    const next: Record<string, string> = {};
    if (isSignup) {
      if (name.trim().length < 2) next.name = "Nama tampilan minimal 2 karakter.";
      if (!usernameValid)
        next.username =
          "Username 2-24 karakter: huruf kecil, angka, titik, minus, atau underscore.";
      else if (usernameAvailable === false)
        next.username = "Username itu udah dipakai. Coba yang lain.";
      else if (usernameAvailable !== true)
        next.username = "Lagi ngecek username, tunggu sebentar ya.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        next.email = "Email-nya belum valid.";
    } else if (!identifier.trim()) {
      next.identifier = "Isi email atau username kamu.";
    }
    if (password.length < 8)
      next.password = "Password minimal 8 karakter.";

    setErrors(next);
    setNotice(null);
    if (Object.keys(next).length > 0) return;

    if (!isSupabaseConfigured()) {
      setDemoNotice(true);
      return;
    }

    setLoading(true);

    if (isSignup) {
      const { data, error } = await createClient().auth.signUp({
        email,
        password,
        options: {
          data: {
            username: normalizedUsername,
            display_name: name.trim(),
            avatar_color: "#a83a14",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/app`,
        },
      });
      setLoading(false);
      if (error) {
        setErrors({ form: humanizeAuthError(error.message) });
        return;
      }
      if (!data.session) {
        setNotice(
          "Akun kebuat. Cek email kamu buat konfirmasi, terus masuk di sini.",
        );
        return;
      }
      router.push("/app");
      router.refresh();
      return;
    }

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: identifier.trim(), password }),
    });
    const result = (await response.json().catch(() => ({}))) as {
      error?: string;
      retryAfter?: number;
    };
    setLoading(false);

    if (!response.ok) {
      setErrors({ form: result.error ?? "Login gagal. Coba lagi ya." });
      if (result.retryAfter) setRetryAfter(result.retryAfter);
      return;
    }

    router.push("/app");
    router.refresh();
  }

  const inputClass =
    "h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent";

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        {isSignup ? "Bikin akun Yapping" : "Masuk ke Yapping"}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {isSignup
          ? "Gratis, no kartu. Pilih username, langsung yapping."
          : "Balik ke circle, lanjutin obrolan."}
      </p>

      <div className="mt-7 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => void oauth("google")}
          disabled={oauthLoading !== null}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-canvas-elev text-sm font-semibold transition-colors hover:border-accent/50 disabled:opacity-60"
        >
          <GoogleMark />
          {oauthLoading === "google" ? "Buka..." : "Google"}
        </button>
        <button
          type="button"
          onClick={() => void oauth("github")}
          disabled={oauthLoading !== null}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-canvas-elev text-sm font-semibold transition-colors hover:border-accent/50 disabled:opacity-60"
        >
          <GitHubMark />
          {oauthLoading === "github" ? "Buka..." : "GitHub"}
        </button>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
          atau pakai {isSignup ? "email" : "email / username"}
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {isSignup ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                Nama tampilan
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="misal: Rexa"
                autoComplete="nickname"
                maxLength={32}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={inputClass}
              />
              {errors.name ? (
                <span id="name-error" role="alert" className="text-xs text-danger">
                  {errors.name}
                </span>
              ) : null}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted">
                Username
                {normalizedUsername.length >= 2 ? (
                  <span
                    className={`flex items-center gap-1 normal-case tracking-normal ${
                      usernameAvailable === false
                        ? "text-danger"
                        : usernameAvailable
                          ? "text-accent"
                          : "text-muted"
                    }`}
                  >
                    {usernameChecking
                      ? "ngecek..."
                      : usernameAvailable === false
                        ? "udah dipakai"
                        : usernameAvailable
                          ? (
                              <>
                                <CheckIcon width={12} height={12} />
                                bisa dipakai
                              </>
                            )
                          : usernameValid
                            ? ""
                            : "formatnya belum pas"}
                  </span>
                ) : null}
              </span>
              <div
                className={`flex h-11 items-center rounded-xl border bg-canvas-elev px-3 transition-colors focus-within:border-accent ${
                  errors.username ? "border-danger" : "border-line"
                }`}
              >
                <span className="font-mono text-sm text-muted">@</span>
                <input
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
                  }
                  placeholder="rexa"
                  autoComplete="username"
                  maxLength={24}
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? "username-error" : undefined}
                  className="h-full min-w-0 flex-1 bg-transparent pl-1 text-sm outline-none placeholder:text-muted"
                />
              </div>
              {errors.username ? (
                <span id="username-error" role="alert" className="text-xs text-danger">
                  {errors.username}
                </span>
              ) : null}
            </label>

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
                aria-describedby={errors.email ? "email-error" : undefined}
                className={inputClass}
              />
              {errors.email ? (
                <span id="email-error" role="alert" className="text-xs text-danger">
                  {errors.email}
                </span>
              ) : null}
            </label>
          </>
        ) : (
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Email atau username
            </span>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="nama@email.com atau @rexa"
              autoComplete="username"
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={errors.identifier ? "identifier-error" : undefined}
              className={inputClass}
            />
            {errors.identifier ? (
              <span id="identifier-error" role="alert" className="text-xs text-danger">
                {errors.identifier}
              </span>
            ) : null}
          </label>
        )}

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
            aria-describedby={errors.password ? "password-error" : undefined}
            className={inputClass}
          />
          {errors.password ? (
            <span id="password-error" role="alert" className="text-xs text-danger">
              {errors.password}
            </span>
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

        {locked ? (
          <p
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            Kelamaan nyoba. Bisa masuk lagi dalam{" "}
            <span className="font-mono font-bold">{retryAfter}</span> detik.
          </p>
        ) : errors.form ? (
          <p
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            {errors.form}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || locked}
          className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Sebentar..." : isSignup ? "Gas bikin akun" : "Gas masuk"}
          <ArrowRightIcon width={15} height={15} />
        </button>
      </form>

      {notice ? (
        <p className="mt-4 rounded-xl border border-line bg-panel px-3 py-2 text-xs leading-relaxed text-muted">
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
