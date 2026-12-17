"use client";

import { useSyncExternalStore } from "react";

export const ACCENTS = [
  { id: "orange", label: "Oren", swatch: "#ff6b3d" },
  { id: "mint", label: "Mint", swatch: "#3ddc97" },
  { id: "lilac", label: "Lilac", swatch: "#b18cff" },
  { id: "amber", label: "Amber", swatch: "#ffc247" },
  { id: "sky", label: "Langit", swatch: "#6cc6ff" },
] as const;

export const WALLPAPERS = [
  { id: "none", label: "Polos" },
  { id: "dots", label: "Titik" },
  { id: "grid", label: "Garis" },
  { id: "glow", label: "Glow" },
] as const;

export const FONT_SIZES = [
  { id: "sm", label: "Kecil" },
  { id: "md", label: "Pas" },
  { id: "lg", label: "Gede" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];
export type WallpaperId = (typeof WALLPAPERS)[number]["id"];
export type FontId = (typeof FONT_SIZES)[number]["id"];

export type Appearance = {
  accent: AccentId;
  wallpaper: WallpaperId;
  font: FontId;
};

export const DEFAULT_APPEARANCE: Appearance = {
  accent: "orange",
  wallpaper: "none",
  font: "md",
};

const KEY = "yapping-appearance-v1";
const listeners = new Set<() => void>();
let cache: Appearance | null = null;

function sanitize(value: unknown): Appearance {
  const raw = (value ?? {}) as Partial<Record<keyof Appearance, unknown>>;
  const pick = <T extends string>(list: readonly { id: T }[], v: unknown, fallback: T) =>
    list.some((item) => item.id === v) ? (v as T) : fallback;
  return {
    accent: pick(ACCENTS, raw.accent, DEFAULT_APPEARANCE.accent),
    wallpaper: pick(WALLPAPERS, raw.wallpaper, DEFAULT_APPEARANCE.wallpaper),
    font: pick(FONT_SIZES, raw.font, DEFAULT_APPEARANCE.font),
  };
}

function read(): Appearance {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = sanitize(raw ? JSON.parse(raw) : null);
  } catch {
    cache = DEFAULT_APPEARANCE;
  }
  return cache;
}

export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement;
  if (appearance.accent === "orange") root.removeAttribute("data-accent");
  else root.setAttribute("data-accent", appearance.accent);
  if (appearance.wallpaper === "none") root.removeAttribute("data-wallpaper");
  else root.setAttribute("data-wallpaper", appearance.wallpaper);
  if (appearance.font === "md") root.removeAttribute("data-font");
  else root.setAttribute("data-font", appearance.font);
}

export function setAppearance(patch: Partial<Appearance>) {
  const next = { ...read(), ...patch };
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  applyAppearance(next);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Appearance {
  return read();
}

function getServerSnapshot(): Appearance {
  return DEFAULT_APPEARANCE;
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Skrip inline di layout memakai key yang sama sebelum React hydrate,
// biar tema nggak sempat berkedip.
export const APPEARANCE_KEY = KEY;
