"use client";

import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { CloseIcon } from "@/components/ui/icons";
import { useDialogFocus } from "@/components/ui/use-dialog-focus";
import { saveProfile, type Profile } from "@/lib/local-persist";

const COLORS = ["#a83a14", "#2f4858", "#5a3b6b", "#4b5d3a", "#8a4b2f", "#3d5a80"];

export function Onboarding({
  initial,
  onClose,
}: {
  initial: Profile | null;
  onClose?: () => void;
}) {
  const dialogRef = useDialogFocus(onClose);
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? COLORS[0]);
  const [error, setError] = useState("");

  const initialLetter = name.trim().charAt(0).toUpperCase() || "?";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    setError("");
    saveProfile({ name: trimmed, color });
    onClose?.();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="animate-pop relative w-full max-w-md rounded-3xl border border-line bg-panel p-6 shadow-2xl sm:p-8"
      >
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
          >
            <CloseIcon width={16} height={16} />
          </button>
        ) : null}

        <Logo />

        <h2
          id="onboarding-title"
          className="mt-8 font-display text-3xl font-semibold tracking-tight"
        >
          {initial ? "Atur profil kamu" : "Masuk sebagai siapa?"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Pilih nama tampilan dan warna avatar. Bisa diubah kapan aja kok.
        </p>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-5" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Nama tampilan
            </span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="misal: rexa"
              maxLength={24}
              className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
            />
          </label>

          <fieldset>
            <legend className="font-mono text-xs uppercase tracking-wider text-muted">
              Avatar
            </legend>
            <div className="mt-2 flex items-center gap-4">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              >
                {initialLetter}
              </span>
              <div className="flex flex-wrap gap-2">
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
            </div>
          </fieldset>

          {error ? (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-1 h-11 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110"
          >
            {initial ? "Simpan perubahan" : "Gas masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
