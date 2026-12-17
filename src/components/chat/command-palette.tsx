"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CloseIcon,
  HashIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SparkIcon,
  SunIcon,
} from "@/components/ui/icons";
import { useDialogFocus } from "@/components/ui/use-dialog-focus";
import type { Room } from "@/lib/chat-data";

type PaletteProps = {
  rooms: Room[];
  activeId: string;
  onClose: () => void;
  onSelectRoom: (id: string) => void;
  onCreateRoom: () => void;
  onSearch: () => void;
  onOpenSettings: (tab?: "profile" | "appearance") => void;
  onOpenShortcuts: () => void;
  onToggleTheme: () => void;
  onLogout: () => void;
  onInstall?: () => void;
};

type Item = {
  id: string;
  label: string;
  hint?: string;
  group: string;
  keywords?: string;
  icon: React.ReactNode;
  run: () => void;
};

export function CommandPalette({
  rooms,
  activeId,
  onClose,
  onSelectRoom,
  onCreateRoom,
  onSearch,
  onOpenSettings,
  onOpenShortcuts,
  onToggleTheme,
  onLogout,
  onInstall,
}: PaletteProps) {
  const reduce = useReducedMotion();
  const dialogRef = useDialogFocus(onClose);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo<Item[]>(() => {
    const actions: Item[] = [
      {
        id: "new-room",
        label: "Room baru",
        hint: "Bikin room grup atau mulai DM",
        group: "Aksi",
        keywords: "buat bikin grup dm chat",
        icon: <PlusIcon width={15} height={15} />,
        run: onCreateRoom,
      },
      {
        id: "search",
        label: "Cari pesan di room ini",
        hint: "Filter pesan yang sedang tampil",
        group: "Aksi",
        keywords: "search cari temukan",
        icon: <SearchIcon width={15} height={15} />,
        run: onSearch,
      },
      {
        id: "settings",
        label: "Pengaturan profil",
        hint: "Foto, nama, username, warna",
        group: "Aksi",
        keywords: "akun edit nama foto username avatar",
        icon: <SettingsIcon width={15} height={15} />,
        run: () => onOpenSettings("profile"),
      },
      {
        id: "appearance",
        label: "Tampilan chat",
        hint: "Aksen, wallpaper, ukuran font",
        group: "Aksi",
        keywords: "tema warna font wallpaper tampilan",
        icon: <SparkIcon width={15} height={15} />,
        run: () => onOpenSettings("appearance"),
      },
      {
        id: "theme",
        label: "Ganti mode terang / gelap",
        group: "Aksi",
        keywords: "theme dark light tema gelap terang",
        icon: <SunIcon width={15} height={15} />,
        run: onToggleTheme,
      },
      {
        id: "shortcuts",
        label: "Pintasan keyboard",
        hint: "Lihat semua shortcut",
        group: "Aksi",
        keywords: "keyboard shortcut hotkey bantuan",
        icon: <span className="font-mono text-[13px] font-bold">?</span>,
        run: onOpenShortcuts,
      },
    ];
    if (onInstall) {
      actions.push({
        id: "install",
        label: "Install Yapping",
        hint: "Buka kayak aplikasi dari home screen",
        group: "Aksi",
        keywords: "pwa install aplikasi offline",
        icon: <SparkIcon width={15} height={15} />,
        run: onInstall,
      });
    }
    actions.push({
      id: "logout",
      label: "Keluar akun",
      group: "Aksi",
      keywords: "logout signout keluar",
      icon: <LogOutIcon width={15} height={15} />,
      run: onLogout,
    });

    const roomItems: Item[] = rooms.map((room) => ({
      id: `room-${room.id}`,
      label: room.kind === "channel" ? `# ${room.name}` : room.name,
      hint:
        room.id === activeId
          ? "sekarang di sini"
          : room.topic || (room.kind === "dm" ? "DM" : undefined),
      group: "Lompat ke room",
      keywords: `${room.name} ${room.topic} ${room.kind}`,
      icon:
        room.kind === "channel" ? (
          <HashIcon width={15} height={15} />
        ) : (
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: room.color ?? "var(--accent)" }}
          />
        ),
      run: () => onSelectRoom(room.id),
    }));

    return [...actions, ...roomItems];
  }, [
    rooms,
    activeId,
    onCreateRoom,
    onSearch,
    onOpenSettings,
    onOpenShortcuts,
    onToggleTheme,
    onLogout,
    onInstall,
    onSelectRoom,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""} ${item.group}`
        .toLowerCase()
        .includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(item: Item | undefined) {
    if (!item) return;
    onClose();
    item.run();
  }

  const groups = useMemo(() => {
    const map = new Map<string, { item: Item; index: number }[]>();
    filtered.forEach((item, index) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, index });
      map.set(item.group, list);
    });
    return [...map.entries()];
  }, [filtered]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.15 }}
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/55 px-0 pt-0 backdrop-blur-[2px] sm:px-3 sm:pt-[14vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        initial={reduce ? false : { opacity: 0, y: -10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }
        }
        className="flex h-dvh w-full max-w-xl flex-col overflow-hidden rounded-none border-0 bg-panel pt-[env(safe-area-inset-top)] shadow-2xl sm:h-auto sm:rounded-2xl sm:border sm:border-line sm:pt-0"
      >
        <div className="flex items-center gap-2 border-b border-line px-4">
          <SearchIcon width={16} height={16} className="shrink-0 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, filtered.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(filtered[active]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                onClose();
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={filtered[active]?.id}
            placeholder="Ketik aksi atau nama room..."
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted sm:h-12 sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup palette"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink sm:hidden"
          >
            <CloseIcon width={15} height={15} />
          </button>
          <span className="hidden sm:inline">
            <Kbd>esc</Kbd>
          </span>
        </div>

        <div
          id="palette-list"
          ref={listRef}
          role="listbox"
          aria-label="Hasil command palette"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 sm:max-h-[58dvh] sm:flex-none"
        >
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-muted">
              Nggak ada yang cocok. Coba kata lain.
            </p>
          ) : (
            groups.map(([group, entries]) => (
              <div key={group} className="mb-1">
                <p className="px-2.5 pb-1 pt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                  {group}
                </p>
                {entries.map(({ item, index }) => (
                  <button
                    key={item.id}
                    id={item.id}
                    data-index={index}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(item)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      index === active
                        ? "bg-accent-soft text-accent"
                        : "text-ink hover:bg-panel-2"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-canvas-elev text-muted">
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint ? (
                      <span className="hidden max-w-[45%] truncate text-[11px] text-muted sm:block">
                        {item.hint}
                      </span>
                    ) : null}
                    {index === active ? (
                      <span className="font-mono text-[10px] text-accent">↵</span>
                    ) : null}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-line px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] font-mono text-[10px] text-muted sm:pb-2">
          <span className="hidden sm:inline">↑↓ pilih</span>
          <span className="hidden sm:inline">↵ buka</span>
          <span className="ml-auto hidden sm:inline">⌘K / Ctrl K</span>
          <span className="sm:hidden">Ketuk hasil buat buka</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ShortcutSheet({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const dialogRef = useDialogFocus(onClose);
  const shortcuts: { keys: string[]; label: string }[] = [
    { keys: ["⌘", "K"], label: "Buka command palette" },
    { keys: ["Ctrl", "K"], label: "Buka command palette (Windows/Linux)" },
    { keys: ["↑", "↓"], label: "Pilih hasil di palette" },
    { keys: ["↵"], label: "Kirim pesan / buka hasil" },
    { keys: ["Shift", "↵"], label: "Baris baru di pesan" },
    { keys: ["Alt", "↑"], label: "Room sebelumnya" },
    { keys: ["Alt", "↓"], label: "Room berikutnya" },
    { keys: ["?"], label: "Buka daftar pintasan ini" },
    { keys: ["Esc"], label: "Tutup panel atau palette" },
  ];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.16 }}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 backdrop-blur-[2px] sm:items-center sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Pintasan keyboard"
        initial={reduce ? false : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: 20 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
        }
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-line bg-panel shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Pintasan keyboard
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pintasan"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink"
          >
            <CloseIcon width={15} height={15} />
          </button>
        </div>
        <ul className="flex flex-col gap-0.5 px-3 py-3">
          {shortcuts.map((s) => (
            <li
              key={s.label}
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-panel-2"
            >
              <span className="text-muted">{s.label}</span>
              <span className="flex shrink-0 gap-1">
                {s.keys.map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-line bg-canvas-elev px-1.5 py-0.5 font-mono text-[10px] text-muted">
      {children}
    </kbd>
  );
}
