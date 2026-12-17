"use client";

import { MoonIcon, SunIcon } from "@/components/ui/icons";

export function toggleTheme() {
  const root = document.documentElement;
  const next = !root.classList.contains("light");
  root.classList.toggle("light", next);
  try {
    localStorage.setItem("yapping-theme", next ? "light" : "dark");
  } catch {}
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Ganti tema terang atau gelap"
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent/50 hover:text-ink ${className}`}
    >
      <SunIcon width={17} height={17} className="[.light_&]:hidden" />
      <MoonIcon width={17} height={17} className="hidden [.light_&]:block" />
    </button>
  );
}
