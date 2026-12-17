"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckIcon, CloseIcon, EditIcon, LogOutIcon } from "@/components/ui/icons";
import { useDialogFocus } from "@/components/ui/use-dialog-focus";
import { createClient } from "@/lib/supabase/client";
import {
  ACCENTS,
  FONT_SIZES,
  WALLPAPERS,
  setAppearance,
  useAppearance,
} from "@/lib/appearance";

const COLORS = ["#a83a14", "#2f4858", "#5a3b6b", "#4b5d3a", "#8a4b2f", "#3d5a80"];

type Tab = "profile" | "appearance";

export function ProfileSettings({
  userId,
  initial,
  initialTab = "profile",
  onClose,
  onSaved,
  onLogout,
}: {
  userId: string;
  initial: {
    username: string;
    displayName: string;
    color: string;
    avatarUrl?: string | null;
  };
  initialTab?: Tab;
  onClose: () => void;
  onSaved: () => void;
  onLogout: () => void;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useDialogFocus(onClose);
  const [tab, setTab] = useState<Tab>(initialTab);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] sm:items-center sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan profil dan tampilan"
        initial={reduce ? false : { opacity: 0, y: 40, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? undefined : { opacity: 0, y: 24, scale: 0.99 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }
        }
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-panel shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden"
        />
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Pengaturan
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Profil kamu dan tampilan chat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
          >
            <CloseIcon width={16} height={16} />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Bagian pengaturan"
          className="mx-5 mt-4 flex gap-1 rounded-xl bg-canvas-elev p-1"
        >
          {(
            [
              ["profile", "Profil"],
              ["appearance", "Tampilan"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`relative flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === id ? "text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              {tab === id ? (
                <motion.span
                  layoutId="settings-tab"
                  className="absolute inset-0 rounded-lg bg-accent"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                />
              ) : null}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
            >
              {tab === "profile" ? (
                <ProfileTab
                  userId={userId}
                  initial={initial}
                  onSaved={onSaved}
                  onLogout={onLogout}
                />
              ) : (
                <AppearanceTab />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProfileTab({
  userId,
  initial,
  onSaved,
  onLogout,
}: {
  userId: string;
  initial: {
    username: string;
    displayName: string;
    color: string;
    avatarUrl?: string | null;
  };
  onSaved: () => void;
  onLogout: () => void;
}) {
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
  const [saved, setSaved] = useState(false);

  const normalized = username.trim().toLowerCase();
  const valid = /^[a-z0-9_.-]{2,24}$/.test(normalized);
  const unchanged = normalized === initial.username.toLowerCase();
  const checked = usernameCheck.username === normalized;
  const available = unchanged
    ? true
    : valid && checked
      ? usernameCheck.available
      : null;
  const checking = valid && !unchanged && !checked;

  useEffect(() => {
    if (!valid || unchanged) return;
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
  }, [normalized, valid, unchanged]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(onSaved, 700);
    return () => window.clearTimeout(timer);
  }, [saved, onSaved]);

  const initialLetter = displayName.trim().charAt(0).toUpperCase() || "?";
  const dirty =
    displayName.trim() !== initial.displayName ||
    normalized !== initial.username.toLowerCase() ||
    color !== initial.color ||
    Boolean(photo) ||
    preview !== (initial.avatarUrl ?? null);

  function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File-nya harus gambar ya.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Fotonya kegedean. Maksimal 2MB.");
      return;
    }
    setError("");
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || saved) return;
    if (displayName.trim().length < 2) {
      setError("Nama tampilan minimal 2 karakter.");
      return;
    }
    if (!valid) {
      setError(
        "Username 2-24 karakter, isinya huruf kecil, angka, titik, minus, atau underscore.",
      );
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
    setSaved(true);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="flex items-center gap-4">
        <span
          className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cover bg-center text-lg font-bold text-white ring-1 ring-line"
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
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold transition-colors hover:border-accent/60 hover:text-accent">
            <EditIcon width={12} height={12} />
            {preview ? "Ganti foto" : "Upload foto"}
            <input
              type="file"
              accept="image/*"
              onChange={pickPhoto}
              className="sr-only"
            />
          </label>
          <p className="mt-1 text-[11px] text-muted">JPG/PNG, maks 2MB.</p>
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

      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-xs uppercase tracking-wider text-muted">
          Nama tampilan
        </span>
        <input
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
        <span className="text-[11px] text-muted">
          Username adalah alamat unik kamu, boleh diganti kapan aja.
        </span>
      </label>

      <fieldset>
        <legend className="font-mono text-xs uppercase tracking-wider text-muted">
          Warna avatar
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
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy || saved || available === false || !dirty}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-[filter,background-color] disabled:opacity-50 ${
          saved
            ? "bg-mint text-[#04160d]"
            : "bg-accent text-accent-ink hover:brightness-110"
        }`}
      >
        {saved ? (
          <>
            <CheckIcon width={15} height={15} /> Tersimpan
          </>
        ) : busy ? (
          "Sebentar..."
        ) : (
          "Simpan perubahan"
        )}
      </button>

      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs text-muted transition-colors hover:bg-panel-2 hover:text-danger"
      >
        <LogOutIcon width={13} height={13} />
        Keluar dari akun
      </button>
    </form>
  );
}

function AppearanceTab() {
  const appearance = useAppearance();
  const reduce = useReducedMotion();

  const previewTile = useMemo(() => {
    if (appearance.wallpaper === "dots") {
      return {
        backgroundImage:
          "radial-gradient(rgba(154,161,180,.45) 1px, transparent 1px)",
        backgroundSize: "10px 10px",
      };
    }
    if (appearance.wallpaper === "grid") {
      return {
        backgroundImage:
          "linear-gradient(rgba(154,161,180,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(154,161,180,.28) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
      };
    }
    if (appearance.wallpaper === "glow") {
      return {
        backgroundImage:
          "radial-gradient(ellipse at 20% 0%, var(--accent-soft), transparent 60%)",
      };
    }
    return {};
  }, [appearance.wallpaper]);

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
          Warna aksen
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACCENTS.map((accent) => (
            <button
              key={accent.id}
              type="button"
              onClick={() => setAppearance({ accent: accent.id })}
              aria-label={`Aksen ${accent.label}`}
              aria-pressed={appearance.accent === accent.id}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                appearance.accent === accent.id
                  ? "border-ink text-ink"
                  : "border-line text-muted hover:text-ink"
              }`}
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: accent.swatch }}
              />
              {accent.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
          Wallpaper chat
        </h3>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {WALLPAPERS.map((wall) => (
            <button
              key={wall.id}
              type="button"
              onClick={() => setAppearance({ wallpaper: wall.id })}
              aria-label={`Wallpaper ${wall.label}`}
              aria-pressed={appearance.wallpaper === wall.id}
              className={`group flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition-colors ${
                appearance.wallpaper === wall.id
                  ? "border-accent"
                  : "border-line hover:border-accent/40"
              }`}
            >
              <span
                className="h-10 w-full rounded-md bg-canvas-elev"
                style={
                  wall.id === "dots"
                    ? {
                        backgroundImage:
                          "radial-gradient(rgba(154,161,180,.45) 1px, transparent 1px)",
                        backgroundSize: "8px 8px",
                      }
                    : wall.id === "grid"
                      ? {
                          backgroundImage:
                            "linear-gradient(rgba(154,161,180,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(154,161,180,.3) 1px, transparent 1px)",
                          backgroundSize: "10px 10px",
                        }
                      : wall.id === "glow"
                        ? {
                            backgroundImage:
                              "radial-gradient(ellipse at 30% 10%, var(--accent-soft), transparent 65%)",
                          }
                        : undefined
                }
              />
              <span className="text-[11px] text-muted">{wall.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
          Ukuran font
        </h3>
        <div className="mt-2 flex gap-1 rounded-xl bg-canvas-elev p-1">
          {FONT_SIZES.map((size) => (
            <button
              key={size.id}
              type="button"
              onClick={() => setAppearance({ font: size.id })}
              aria-pressed={appearance.font === size.id}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                appearance.font === size.id
                  ? "bg-accent text-accent-ink"
                  : "text-muted hover:text-ink"
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Contoh: Halo, ini ukuran font chat kamu sekarang.
        </p>
      </section>

      <section>
        <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
          Preview
        </h3>
        <motion.div
          key={`${appearance.accent}-${appearance.font}`}
          initial={reduce ? false : { scale: 0.98, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className="mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-canvas px-3 py-4"
          style={previewTile}
        >
          <div className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            >
              R
            </span>
            <div className="rounded-2xl rounded-tl-sm bg-panel px-3 py-1.5 text-xs">
              Halo, kerja hari ini gimana?
            </div>
          </div>
          <div className="ml-auto rounded-2xl rounded-tr-sm bg-accent px-3 py-1.5 text-xs text-accent-ink">
            Rame! Chat-nya makin enak dibaca.
          </div>
        </motion.div>
      </section>
    </div>
  );
}
