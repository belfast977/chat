"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { createClient } from "@/lib/supabase/client";

const COLORS = ["#a83a14", "#2f4858", "#5a3b6b", "#4b5d3a", "#8a4b2f", "#3d5a80"];

export function ProfileSetup({
  userId,
  initial,
}: {
  userId: string;
  initial: {
    username: string;
    displayName: string;
    color: string;
    avatarUrl?: string | null;
  };
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [username, setUsername] = useState(initial.username);
  const [color, setColor] = useState(initial.color);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    initial.avatarUrl ?? null,
  );
  const [usernameCheck, setUsernameCheck] = useState<{
    username: string;
    available: boolean | null;
  }>({ username: "", available: null });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const normalized = username.trim().toLowerCase();
  const valid = /^[a-z0-9_.-]{2,24}$/.test(normalized);
  const checked = usernameCheck.username === normalized;
  const available = valid && checked ? usernameCheck.available : null;
  const checking = valid && !checked;

  useEffect(() => {
    if (!valid) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const { data } = await createClient().rpc("username_available", {
        p_username: normalized,
      });
      if (!active) return;
      setUsernameCheck({ username: normalized, available: Boolean(data) });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [normalized, valid]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (displayName.trim().length < 2) {
      setError("Nama tampilan minimal 2 karakter.");
      return;
    }
    if (!valid) {
      setError("Username 2-24 karakter, isinya huruf kecil, angka, titik, minus, atau underscore.");
      return;
    }
    if (available === false) {
      setError("Username itu udah dipakai. Coba yang lain.");
      return;
    }

    setBusy(true);
    setError("");
    const supabase = createClient();

    let avatarUrl = initial.avatarUrl ?? null;
    if (photo) {
      if (photo.size > 2 * 1024 * 1024) {
        setBusy(false);
        setError("Fotonya kegedean. Maksimal 2MB.");
        return;
      }
      const ext =
        photo.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
        "png";
      const path = `${userId}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, photo, { contentType: photo.type, upsert: true });
      if (uploadError) {
        setBusy(false);
        setError("Upload foto gagal. Coba file lain ya.");
        return;
      }
      avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data
        .publicUrl;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        username: normalized,
        display_name: displayName.trim(),
        avatar_color: color,
        avatar_url: avatarUrl,
        onboarded: true,
      })
      .eq("id", userId);
    setBusy(false);

    if (updateError) {
      setError(
        updateError.code === "23505"
          ? "Username itu udah dipakai. Coba yang lain."
          : "Gagal nyimpen profil. Coba lagi ya.",
      );
      return;
    }
    router.push("/app");
    router.refresh();
  }

  const initialLetter = displayName.trim().charAt(0).toUpperCase() || "?";

  function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File-nya harus gambar ya.");
      return;
    }
    setError("");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-panel p-10 lg:flex">
        <div
          aria-hidden="true"
          className="animate-drift absolute -left-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_70%)]"
        />
        <div className="relative font-mono text-[11px] uppercase tracking-wider text-muted">
          yapping · profil
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
            kartu nama kamu di chat
          </p>
          <div className="mt-3 rounded-2xl border border-line bg-canvas-elev p-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full bg-cover bg-center text-base font-bold text-white"
                style={
                  preview
                    ? { backgroundImage: `url(${preview})` }
                    : { backgroundColor: color }
                }
                aria-hidden="true"
              >
                {preview ? null : initialLetter}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {displayName.trim() || "nama kamu"}
                </p>
                <p className="truncate font-mono text-xs text-muted">
                  @{normalized || "username"}
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-2xl rounded-tl-sm bg-panel-2 px-3 py-2 text-[13px] leading-relaxed">
              halo, aku {displayName.trim() || "baru join"}
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Nama tampilan boleh sama kayak orang lain. Username nggak boleh
            kembar, karena itu alamat unik kamu.
          </p>
        </div>

        <p className="relative font-mono text-[11px] uppercase tracking-wider text-muted">
          satu langkah lagi
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Lengkapi profil dulu
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Kamu masuk lewat provider. Pilih username unik dan nama tampilan
            sebelum mulai yapping.
          </p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                Nama tampilan
              </span>
              <input
                autoFocus
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={32}
                placeholder="misal: Rexa"
                className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted">
                Username
                {normalized.length >= 2 ? (
                  <span
                    className={
                      available === false
                        ? "normal-case tracking-normal text-danger"
                        : available
                          ? "flex items-center gap-1 normal-case tracking-normal text-accent"
                          : "normal-case tracking-normal text-muted"
                    }
                  >
                    {checking
                      ? "ngecek..."
                      : available === false
                        ? "udah dipakai"
                        : available
                          ? (
                              <>
                                <CheckIcon width={12} height={12} /> bisa dipakai
                              </>
                            )
                          : ""}
                  </span>
                ) : null}
              </span>
              <div className="flex h-11 items-center rounded-xl border border-line bg-canvas-elev px-3 transition-colors focus-within:border-accent">
                <span className="font-mono text-sm text-muted">@</span>
                <input
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
                  }
                  maxLength={24}
                  placeholder="rexa"
                  autoComplete="username"
                  className="h-full min-w-0 flex-1 bg-transparent pl-1 text-sm outline-none placeholder:text-muted"
                />
              </div>
            </label>

            <fieldset>
              <legend className="font-mono text-xs uppercase tracking-wider text-muted">
                Foto profil
              </legend>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cover bg-center text-sm font-bold text-white ring-1 ring-line"
                  style={
                    preview
                      ? { backgroundImage: `url(${preview})` }
                      : { backgroundColor: color }
                  }
                  aria-hidden="true"
                >
                  {preview ? null : initialLetter}
                </span>
                <div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold transition-colors hover:border-accent/60 hover:text-accent">
                    {preview ? "Ganti foto" : "Upload foto"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={pickPhoto}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-1 text-[11px] text-muted">
                    JPG/PNG, maks 2MB. Opsional.
                  </p>
                  {preview ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null);
                        setPreview(null);
                      }}
                      className="mt-1 text-[11px] text-muted underline underline-offset-2 hover:text-danger"
                    >
                      hapus foto
                    </button>
                  ) : null}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="font-mono text-xs uppercase tracking-wider text-muted">
                Atau warna avatar
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={`Pilih warna avatar ${c}`}
                    aria-pressed={color === c}
                    className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                      color === c ? "border-ink" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </fieldset>

            {error ? (
              <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy || available === false}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-50"
            >
              {busy ? "Sebentar..." : "Gas masuk"}
              <ArrowRightIcon width={15} height={15} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
