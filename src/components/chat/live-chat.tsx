"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Avatar, MessageRow, RoomButton } from "@/components/chat/chat-shell";
import { CommandPalette, ShortcutSheet } from "@/components/chat/command-palette";
import { ProfileSettings } from "@/components/chat/profile-settings";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle, toggleTheme } from "@/components/ui/theme-toggle";
import { useDialogFocus } from "@/components/ui/use-dialog-focus";
import {
  BellIcon,
  ChevronDownIcon,
  ClipIcon,
  CloseIcon,
  HashIcon,
  LogOutIcon,
  MicIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SmileIcon,
  SparkIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { createClient } from "@/lib/supabase/client";
import type { Member, Message } from "@/lib/chat-data";
import type { LiveData } from "@/lib/live-types";

const EMOJIS = ["🔥", "😭", "🤝", "👀", "💀", "🍳"];

const EMPTY_MESSAGES: Message[] = [];

const DRAFTS_KEY = "yapping-drafts-v1";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function readDrafts(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
  } catch {
    return {};
  }
}

function nowTime() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useDialogFocus(onClose);
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-0 backdrop-blur-[2px] sm:items-center sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }
        }
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-panel p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink"
          >
            <CloseIcon width={16} height={16} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </motion.div>
    </motion.div>
  );
}

function Sheet({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useDialogFocus(onClose);
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduce ? undefined : { opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] md:hidden"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={reduce ? false : { y: "100%" }}
        animate={{ y: 0 }}
        exit={reduce ? undefined : { y: "100%" }}
        transition={
          reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 38 }
        }
        className="flex max-h-[85dvh] w-full flex-col rounded-t-3xl border border-line bg-panel pb-[env(safe-area-inset-bottom)] shadow-2xl"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-semibold tracking-tight">
              {title}
            </h2>
            {subtitle ? (
              <p className="truncate text-xs text-muted">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
          >
            <CloseIcon width={15} height={15} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-xs uppercase tracking-wider text-muted">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
      />
    </label>
  );
}

export function LiveChat({
  live,
  initialRoomId,
}: {
  live: LiveData;
  initialRoomId?: string;
}) {
  const router = useRouter();
  const firstRoom =
    (initialRoomId && live.rooms.find((r) => r.id === initialRoomId)?.id) ||
    live.rooms[0]?.id ||
    "";

  const [activeId, setActiveId] = useState(firstRoom);
  const [messagesByRoom, setMessagesByRoom] = useState(live.messagesByRoom);
  const [unread, setUnread] = useState<Record<string, number>>(() =>
    Object.fromEntries(live.rooms.map((r) => [r.id, r.unread ?? 0])),
  );
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [mutedByRoom, setMutedByRoom] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(live.rooms.map((r) => [r.id, r.muted ?? false])),
  );
  const [blocked, setBlocked] = useState<string[]>(live.blockedIds);
  const [gifOpen, setGifOpen] = useState(false);
  const [gifQuery, setGifQuery] = useState("");
  const [gifs, setGifs] = useState<{ id: string; url: string; preview: string }[]>([]);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [onlineIds, setOnlineIds] = useState<Set<string>>(
    () => new Set([live.userId]),
  );
  const [typers, setTypers] = useState<string[]>([]);
  const [sendError, setSendError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [createTab, setCreateTab] = useState<"room" | "dm" | "explore">("room");
  const [newVisibility, setNewVisibility] = useState<"private" | "public">("private");
  const [newMax, setNewMax] = useState("100");
  const [newSlow, setNewSlow] = useState("0");
  const [newAnnouncement, setNewAnnouncement] = useState(false);
  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState<
    { id: string; username: string; display_name: string | null; avatar_color: string }[]
  >([]);
  const [publicRooms, setPublicRooms] = useState<
    { id: string; name: string | null; topic: string | null }[]
  >([]);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [invite, setInvite] = useState<{ link: string; roomId: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"profile" | "appearance">(
    "profile",
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
  const [mobileMembersOpen, setMobileMembersOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [installReady, setInstallReady] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    body: string;
    label: string;
    run: () => void;
  } | null>(null);

  const draftsRef = useRef<Record<string, string>>({});
  const installEvent = useRef<InstallPromptEvent | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const typingChannel = useRef<RealtimeChannel | null>(null);
  const lastTypingAt = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const recordedChunks = useRef<Blob[]>([]);
  const recTimer = useRef<number | null>(null);
  const recStream = useRef<MediaStream | null>(null);

  function goToRoom(id: string) {
    router.push(`/app?room=${id}`);
    router.refresh();
  }

  function persistDraft(roomId: string, value: string) {
    const next = { ...draftsRef.current };
    if (value.trim()) next[roomId] = value;
    else delete next[roomId];
    draftsRef.current = next;
    setDrafts(next);
    try {
      window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
    } catch {}
  }

  function selectRoom(id: string) {
    setActiveId(id);
    setQuery("");
    setReplyTo(null);
    setEditing(null);
    setMenuFor(null);
    setDraft(draftsRef.current[id] ?? "");
    setUnread((prev) => ({ ...prev, [id]: 0 }));
    const supabase = createClient();
    void supabase
      .from("conversation_members")
      .update({ last_read_at: new Date().toISOString() })
      .eq("conversation_id", id)
      .eq("user_id", live.userId);
  }

  const activeRoom = live.rooms.find((r) => r.id === activeId) ?? live.rooms[0];
  const messages = messagesByRoom[activeId] ?? EMPTY_MESSAGES;
  const myRole = live.myRoles[activeId] ?? "member";
  const muted = mutedByRoom[activeId] ?? false;

  const visibleMessages = useMemo(() => {
    const blockedSet = new Set(blocked);
    const list = messages.filter((m) => !blockedSet.has(m.senderId ?? ""));
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(
      (m) =>
        m.body?.toLowerCase().includes(q) || m.author.toLowerCase().includes(q),
    );
  }, [messages, query, blocked]);

  const memberNames = useMemo(() => {
    const map = new Map<string, string>();
    map.set(live.userId, live.profile.name);
    for (const list of Object.values(live.membersByRoom)) {
      for (const m of list) map.set(m.id, m.name);
    }
    return map;
  }, [live]);

  const reloadRoom = useCallback(async (id: string) => {
    const res = await fetch(
      `/api/messages?conversation_id=${encodeURIComponent(id)}`,
    );
    if (!res.ok) return;
    const json = (await res.json()) as { messages: Message[] };
    setMessagesByRoom((prev) => ({ ...prev, [id]: json.messages }));
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("yapping:room-events")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload) => {
          const row = payload.new as {
            conversation_id?: string;
            sender_id?: string;
            body?: string | null;
          };
          const old = payload.old as { conversation_id?: string };
          const cid = row?.conversation_id ?? old?.conversation_id;
          if (!cid) return;
          void reloadRoom(cid);
          if (payload.eventType !== "INSERT" || row.sender_id === live.userId) {
            return;
          }
          if (cid !== activeId) {
            setUnread((prev) => ({ ...prev, [cid]: (prev[cid] ?? 0) + 1 }));
          }
          const senderName = memberNames.get(row.sender_id ?? "") ?? "member";
          const mentioned = Boolean(
            row.body?.includes(`@${live.profile.handle ?? live.profile.name}`),
          );
          const shouldNotify =
            mentioned || (!muted && (document.hidden || cid !== activeId));
          if (
            shouldNotify &&
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
          ) {
            new Notification(
              mentioned
                ? `Kamu di-mention ${senderName}`
                : `${senderName} ngirim pesan`,
              { body: row.body ?? "Lampiran", tag: cid },
            );
          }
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeId, reloadRoom, memberNames, muted, live.userId, live.profile.handle, live.profile.name]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`typing:${activeId}`);
    channel.on("broadcast", { event: "typing" }, ({ payload }) => {
      const name = (payload as { name?: string }).name;
      if (!name || name === live.profile.name) return;
      setTypers((prev) => (prev.includes(name) ? prev : [...prev, name]));
      window.setTimeout(() => {
        setTypers((prev) => prev.filter((n) => n !== name));
      }, 2500);
    });
    channel.subscribe();
    typingChannel.current = channel;
    return () => {
      typingChannel.current = null;
      setTypers([]);
      void supabase.removeChannel(channel);
    };
  }, [activeId, live.profile.name]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel("yapping:online", {
      config: { presence: { key: live.userId } },
    });
    channel.on("presence", { event: "sync" }, () => {
      setOnlineIds(new Set(Object.keys(channel.presenceState())));
    });
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        void channel.track({ online_at: new Date().toISOString() });
      }
    });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [live.userId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [activeId, messages.length]);

  useEffect(() => {
    const stored = readDrafts();
    draftsRef.current = stored;
    // Draft cuma hidup di localStorage, jadi dimuat sekali setelah mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrafts(stored);
    setDraft(stored[activeId] ?? "");
    // activeId awal sudah final dari server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onPrompt(e: Event) {
      e.preventDefault();
      installEvent.current = e as InstallPromptEvent;
      setInstallReady(true);
    }
    function onInstalled() {
      installEvent.current = null;
      setInstallReady(false);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Listener dipasang ulang tiap render biar selalu pegang state terbaru;
  // satu listener doang jadi murah.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing = Boolean(
        target?.closest("input, textarea, select, [contenteditable='true']"),
      );
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
        setShortcutsOpen(false);
        return;
      }
      if (typing) return;
      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }
      if (
        e.altKey &&
        (e.key === "ArrowUp" || e.key === "ArrowDown") &&
        live.rooms.length > 1
      ) {
        e.preventDefault();
        const index = live.rooms.findIndex((r) => r.id === activeId);
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const next =
          live.rooms[(index + delta + live.rooms.length) % live.rooms.length];
        if (next) selectRoom(next.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!activeRoom) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-2 bg-canvas text-center">
        <p className="text-sm font-semibold">Belum ada room</p>
        <p className="text-xs text-muted">Bikin room dulu buat mulai ngobrol.</p>
      </div>
    );
  }

  const channelRooms = live.rooms.filter((r) => r.kind === "channel");
  const dmRooms = live.rooms.filter((r) => r.kind === "dm");

  const roomMembers: Member[] = (live.membersByRoom[activeId] ?? []).map((m) => ({
    ...m,
    status: onlineIds.has(m.id) ? "online" : "offline",
  }));
  const onlineMembers = roomMembers.filter((m) => m.status === "online");
  const otherMembers = roomMembers.filter((m) => m.status !== "online");

  const renderMemberRow = (m: Member) => (
    <MemberRow
      key={m.id}
      member={m}
      isMe={m.id === live.userId}
      myRole={myRole}
      menuOpen={menuFor === m.id}
      onMenu={() => setMenuFor(menuFor === m.id ? null : m.id)}
      onDm={() => void startDm(m.id)}
      onRole={() => void setRole(m.id, m.role === "admin" ? "member" : "admin")}
      onKick={() => confirmKick(m.id, m.name)}
      blocked={blocked.includes(m.id)}
      onBlock={() => void toggleBlock(m.id)}
    />
  );

  const mentionMatch = draft.match(/@([\w.-]*)$/);
  const mentionSuggestions = mentionMatch
    ? roomMembers
        .filter(
          (m) =>
            m.id !== live.userId &&
            (m.handle ?? m.name)
              .toLowerCase()
              .startsWith(mentionMatch[1].toLowerCase()),
        )
        .slice(0, 5)
    : [];

  async function send() {
    const text = draft.trim();
    if (!text) return;
    setSendError("");
    const supabase = createClient();

    if (editing) {
      const { error } = await supabase
        .from("messages")
        .update({ body: text, edited_at: new Date().toISOString() })
        .eq("id", editing.id);
      if (error) {
        setSendError("Gagal nyimpen edit. Coba lagi ya.");
        return;
      }
      setEditing(null);
      setDraft(draftsRef.current[activeId] ?? "");
      await reloadRoom(activeId);
      return;
    }

    const reply = replyTo;
    const optimistic: Message = {
      id: `optimistic-${crypto.randomUUID()}`,
      author: live.profile.name,
      color: live.profile.color,
      mine: true,
      time: nowTime(),
      body: text,
      reply: reply
        ? { author: reply.author, body: reply.body ?? "lampiran" }
        : undefined,
    };
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), optimistic],
    }));
    persistDraft(activeId, "");
    setDraft("");
    setReplyTo(null);
    setEmojiOpen(false);

    const { error } = await supabase.from("messages").insert({
      conversation_id: activeId,
      sender_id: live.userId,
      body: text,
      reply_to: reply?.id ?? null,
    });
    if (error) {
      const known =
        error.message.includes("terlalu cepat") ||
        error.message.includes("slow mode") ||
        error.message.includes("pengumuman");
      setSendError(
        known ? error.message : "Pesan gagal dikirim. Coba lagi ya.",
      );
      setMessagesByRoom((prev) => ({
        ...prev,
        [activeId]: (prev[activeId] ?? []).filter((m) => m.id !== optimistic.id),
      }));
      setDraft(text);
      persistDraft(activeId, text);
      return;
    }
    await reloadRoom(activeId);
  }

  async function toggleMute() {
    const next = !muted;
    setMutedByRoom((prev) => ({ ...prev, [activeId]: next }));
    if (
      !next &&
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      void Notification.requestPermission();
    }
    await createClient()
      .from("conversation_members")
      .update({ muted: next })
      .eq("conversation_id", activeId)
      .eq("user_id", live.userId);
  }

  async function toggleBlock(memberId: string) {
    const supabase = createClient();
    if (blocked.includes(memberId)) {
      await supabase
        .from("blocks")
        .delete()
        .eq("blocker_id", live.userId)
        .eq("blocked_id", memberId);
      setBlocked((prev) => prev.filter((id) => id !== memberId));
    } else {
      await supabase
        .from("blocks")
        .insert({ blocker_id: live.userId, blocked_id: memberId });
      setBlocked((prev) => [...prev, memberId]);
    }
    setMenuFor(null);
  }

  async function startRecording() {
    setSendError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordedChunks.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunks.current.push(e.data);
      };
      rec.start();
      recorder.current = rec;
      recStream.current = stream;
      setRecording(true);
      setRecSeconds(0);
      recTimer.current = window.setInterval(() => setRecSeconds((n) => n + 1), 1000);
    } catch {
      setSendError("Mic nggak bisa diakses. Cek izin browser.");
    }
  }

  async function stopRecording(sendIt: boolean) {
    const rec = recorder.current;
    if (!rec) return;
    if (recTimer.current) {
      window.clearInterval(recTimer.current);
      recTimer.current = null;
    }
    const seconds = recSeconds;
    recorder.current = null;
    setRecording(false);

    const done = new Promise<void>((resolve) => {
      rec.addEventListener("stop", () => resolve(), { once: true });
    });
    rec.stop();
    await done;
    recStream.current?.getTracks().forEach((t) => t.stop());
    recStream.current = null;

    if (!sendIt) return;
    const blob = new Blob(recordedChunks.current, {
      type: rec.mimeType || "audio/webm",
    });
    if (blob.size === 0) return;

    const supabase = createClient();
    const path = `${activeId}/${crypto.randomUUID()}-voice.webm`;
    const { error } = await supabase.storage
      .from("attachments")
      .upload(path, blob, { contentType: blob.type });
    if (error) {
      setSendError("Voice note gagal diupload.");
      return;
    }
    const { error: insertError } = await supabase.from("messages").insert({
      conversation_id: activeId,
      sender_id: live.userId,
      attachment_path: path,
      attachment_kind: "voice",
      attachment_meta: {
        duration: `0:${String(seconds).padStart(2, "0")}`,
        name: "voice-note.webm",
        meta: "Voice note",
      },
    });
    if (insertError) {
      setSendError("Voice note gagal dikirim.");
      return;
    }
    await reloadRoom(activeId);
  }

  async function searchGifs(q: string) {
    const key = process.env.NEXT_PUBLIC_GIPHY_API_KEY;
    if (!key) return;
    const res = await fetch(
      `https://api.giphy.com/v1/gifs/search?api_key=${key}&q=${encodeURIComponent(q)}&limit=8&rating=pg`,
    );
    if (!res.ok) return;
    const json = (await res.json()) as {
      data?: {
        id: string;
        images: { original: { url: string }; fixed_height: { url: string } };
      }[];
    };
    setGifs(
      (json.data ?? []).map((g) => ({
        id: g.id,
        url: g.images.original.url,
        preview: g.images.fixed_height.url,
      })),
    );
  }

  async function sendGif(url: string) {
    await createClient().from("messages").insert({
      conversation_id: activeId,
      sender_id: live.userId,
      body: url,
    });
    setGifOpen(false);
    await reloadRoom(activeId);
  }

  async function react(messageId: string, emoji: string) {
    if (messageId.startsWith("optimistic-")) return;
    const supabase = createClient();
    const { error } = await supabase.from("reactions").upsert(
      { message_id: messageId, user_id: live.userId, emoji },
      { onConflict: "message_id,user_id,emoji", ignoreDuplicates: true },
    );
    if (!error) await reloadRoom(activeId);
  }

  async function attach(file: File) {
    setSendError("");
    const supabase = createClient();
    const path = `${activeId}/${crypto.randomUUID()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(path, file);
    if (uploadError) {
      setSendError("Upload gagal. Coba lagi.");
      return;
    }
    const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE";
    const { error } = await supabase.from("messages").insert({
      conversation_id: activeId,
      sender_id: live.userId,
      attachment_path: path,
      attachment_kind: file.type.startsWith("image/") ? "image" : "file",
      attachment_meta: {
        name: file.name,
        meta: `${(file.size / 1024 / 1024).toFixed(1)} MB · ${ext}`,
      },
    });
    if (!error) await reloadRoom(activeId);
  }

  async function logout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  function onDraftChange(value: string) {
    setDraft(value);
    if (!editing) persistDraft(activeId, value);
    const now = Date.now();
    if (value.trim() && now - lastTypingAt.current > 1500) {
      lastTypingAt.current = now;
      void typingChannel.current?.send({
        type: "broadcast",
        event: "typing",
        payload: { name: live.profile.name },
      });
    }
  }

  async function makeInvite(roomId: string): Promise<string | null> {
    const code = crypto.randomUUID().replaceAll("-", "").slice(0, 10);
    const { error } = await createClient().from("invites").insert({
      code,
      conversation_id: roomId,
      created_by: live.userId,
    });
    return error ? null : `${window.location.origin}/join/${code}`;
  }

  async function createGroup(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (name.length < 2 || busy) return;
    setBusy(true);
    setSendError("");
    const { data, error } = await createClient().rpc("create_conversation", {
      p_kind: "group",
      p_name: name,
      p_topic: newTopic.trim(),
      p_member_ids: [],
      p_visibility: newVisibility,
      p_max_members: Number(newMax) || 100,
      p_slow_mode: Number(newSlow) || 0,
      p_announcement: newAnnouncement,
    });
    setBusy(false);
    if (error || !data) {
      setSendError("Gagal bikin room. Coba lagi.");
      return;
    }
    const roomId = data as string;
    setCreateOpen(false);
    setNewName("");
    setNewTopic("");
    const link = await makeInvite(roomId);
    if (link) {
      setCopied(false);
      setInvite({ link, roomId });
    } else {
      goToRoom(roomId);
    }
  }

  async function startDm(otherId: string) {
    const { data } = await createClient().rpc("create_conversation", {
      p_kind: "dm",
      p_name: null,
      p_topic: null,
      p_member_ids: [otherId],
    });
    if (data) goToRoom(data as string);
  }

  async function searchUsers(q: string) {
    setUserQuery(q);
    if (!q.trim()) {
      setUserResults([]);
      return;
    }
    const { data } = await createClient()
      .from("profiles")
      .select("id, username, display_name, avatar_color")
      .ilike("username", `%${q.trim()}%`)
      .neq("id", live.userId)
      .limit(8);
    setUserResults(data ?? []);
  }

  async function openExplore() {
    setCreateTab("explore");
    const supabase = createClient();
    const [{ data: rooms }, { data: mine }] = await Promise.all([
      supabase
        .from("conversations")
        .select("id, name, topic")
        .eq("visibility", "public")
        .neq("kind", "dm")
        .limit(20),
      supabase
        .from("join_requests")
        .select("conversation_id")
        .eq("user_id", live.userId),
    ]);
    setPublicRooms(rooms ?? []);
    setRequestedIds((mine ?? []).map((r) => r.conversation_id as string));
  }

  async function requestJoin(roomId: string) {
    const { error } = await createClient()
      .from("join_requests")
      .insert({ conversation_id: roomId, user_id: live.userId });
    if (!error) setRequestedIds((prev) => [...prev, roomId]);
  }

  async function resolveRequest(memberId: string, approve: boolean) {
    await createClient().rpc("approve_join_request", {
      p_conv: activeId,
      p_user: memberId,
      p_approve: approve,
    });
    router.refresh();
  }

  async function setRole(memberId: string, role: "admin" | "member") {
    await createClient()
      .from("conversation_members")
      .update({ role })
      .eq("conversation_id", activeId)
      .eq("user_id", memberId);
    setMenuFor(null);
    router.refresh();
  }

  async function kick(memberId: string) {
    await createClient()
      .from("conversation_members")
      .delete()
      .eq("conversation_id", activeId)
      .eq("user_id", memberId);
    setMenuFor(null);
    router.refresh();
  }

  function confirmKick(memberId: string, name: string) {
    setMenuFor(null);
    setConfirmAction({
      title: `Keluarkan ${name}?`,
      body: "Dia bakal keluar dari room ini dan harus diundang lagi buat balik.",
      label: "Keluarkan",
      run: () => void kick(memberId),
    });
  }

  async function leaveRoom() {
    await createClient()
      .from("conversation_members")
      .delete()
      .eq("conversation_id", activeId)
      .eq("user_id", live.userId);
    router.push("/app");
    router.refresh();
  }

  async function openInvite() {
    const link = await makeInvite(activeId);
    if (link) {
      setCopied(false);
      setInvite({ link, roomId: activeId });
    } else {
      setSendError("Gagal bikin invite. Cuma admin yang bisa.");
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-canvas-elev md:flex">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <Logo />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Buka command palette"
              className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
            >
              <SparkIcon width={15} height={15} />
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              aria-label="Bikin room baru"
              className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
            >
              <PlusIcon width={16} height={16} />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Room">
          <p className="px-2.5 pb-1.5 font-mono text-xs uppercase tracking-wider text-muted">
            Ruang
          </p>
          <div className="flex flex-col gap-0.5">
            {channelRooms.map((room) => (
              <RoomButton
                key={room.id}
                room={room}
                active={room.id === activeId}
                unread={unread[room.id] ?? 0}
                draft={Boolean(drafts[room.id]?.trim())}
                onClick={() => selectRoom(room.id)}
              />
            ))}
          </div>

          {dmRooms.length > 0 ? (
            <>
              <p className="px-2.5 pb-1.5 pt-5 font-mono text-xs uppercase tracking-wider text-muted">
                DM
              </p>
              <div className="flex flex-col gap-0.5">
                {dmRooms.map((room) => (
                  <RoomButton
                    key={room.id}
                    room={room}
                    active={room.id === activeId}
                    unread={unread[room.id] ?? 0}
                    onClick={() => selectRoom(room.id)}
                  />
                ))}
              </div>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 border-t border-line p-3">
          <button
            type="button"
            onClick={() => {
              setSettingsTab("profile");
              setSettingsOpen(true);
            }}
            aria-label="Buka pengaturan profil"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 text-left transition-colors hover:bg-panel-2"
          >
            <Avatar
              name={live.profile.name}
              color={live.profile.color}
              src={live.profile.avatar}
              status="online"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                {live.profile.name}
              </span>
              <span className="block truncate font-mono text-xs text-muted">
                {live.profile.handle ? `@${live.profile.handle}` : "online"}
              </span>
            </span>
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={logout}
            aria-label="Keluar dari akun"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-danger"
          >
            <LogOutIcon width={17} height={17} />
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <div className="flex min-w-0 items-center gap-2">
            {activeRoom.kind === "channel" ? (
              <HashIcon width={18} height={18} className="shrink-0 text-muted" />
            ) : (
              <Avatar
                name={activeRoom.name}
                color={activeRoom.color ?? "#555"}
                src={activeRoom.avatar}
                size="sm"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{activeRoom.name}</p>
              {activeRoom.topic ? (
                <p className="hidden truncate text-xs text-muted sm:block">
                  {activeRoom.topic}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-1 text-muted">
            <button
              type="button"
              onClick={() => setMobileMembersOpen(true)}
              aria-label="Anggota room"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink lg:hidden"
            >
              <UsersIcon width={17} height={17} />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Cari pesan"
              aria-expanded={searchOpen}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink ${searchOpen ? "bg-panel-2 text-ink" : ""}`}
            >
              <SearchIcon width={17} height={17} />
            </button>
            {activeRoom.kind === "channel" ? (
              <button
                type="button"
                onClick={() => setPinnedOpen((p) => !p)}
                aria-label="Pesan tersemat"
                aria-expanded={pinnedOpen}
                className={`hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink sm:flex ${pinnedOpen ? "bg-panel-2 text-ink" : ""}`}
              >
                <PinIcon width={17} height={17} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void toggleMute()}
              aria-label={muted ? "Bunyikan notifikasi" : "Bisukan notifikasi"}
              aria-pressed={muted}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink ${muted ? "text-danger" : ""}`}
            >
              <BellIcon width={17} height={17} />
            </button>
          </div>
        </header>

        {searchOpen ? (
          <div className="flex items-center gap-2 border-b border-line px-4 py-2">
            <SearchIcon width={15} height={15} className="text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari di ${activeRoom.name}...`}
              aria-label={`Cari pesan di ${activeRoom.name}`}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <span className="font-mono text-xs text-muted">
              {visibleMessages.length} hasil
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setQuery("");
              }}
              aria-label="Tutup pencarian"
              className="flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink"
            >
              <CloseIcon width={13} height={13} />
            </button>
          </div>
        ) : null}

        {pinnedOpen && activeRoom.kind === "channel" ? (
          <div className="flex items-center gap-2 border-b border-line bg-accent-soft/50 px-4 py-1.5 text-xs text-accent">
            <PinIcon width={13} height={13} />
            <span className="font-semibold">
              {activeRoom.visibility === "public" ? "room publik" : "room privat"}
            </span>
            <span className="truncate text-muted">
              {roomMembers.length}/{activeRoom.maxMembers ?? 100} member
              {activeRoom.slowMode ? ` · slow ${activeRoom.slowMode}s` : ""}
              {activeRoom.announcementOnly ? " · announcement" : ""}
            </span>
            <button
              type="button"
              onClick={() => setPinnedOpen(false)}
              aria-label="Tutup pesan tersemat"
              className="ml-auto flex h-5 w-5 items-center justify-center rounded-full text-muted hover:bg-panel-2"
            >
              <CloseIcon width={11} height={11} />
            </button>
          </div>
        ) : null}

        <div className="chat-wallpaper flex-1 overflow-y-auto py-3">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Hari ini
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          {visibleMessages.length === 0 ? (
            <div className="animate-pop flex flex-col items-center gap-2 px-6 py-16 text-center">
              <HashIcon width={22} height={22} className="text-muted" />
              <p className="text-sm font-semibold">
                {query ? "Belum ada yang cocok" : "Room ini masih sunyi"}
              </p>
              <p className="max-w-xs text-xs leading-relaxed text-muted">
                {query
                  ? "Coba kata kunci lain, atau kirim pesan pertama di room ini."
                  : `Belum ada pesan di ${activeRoom.kind === "channel" ? `#${activeRoom.name}` : activeRoom.name}. Kirim yang pertama dan ramein.`}
              </p>
            </div>
          ) : (
            visibleMessages.map((m) => (
              <MessageRow
                key={m.id}
                message={m}
                read={
                  m.mine
                    ? Boolean(
                        m.createdAt &&
                          live.readAtByRoom[activeId] &&
                          live.readAtByRoom[activeId] > m.createdAt,
                      )
                    : undefined
                }
                onReact={(emoji) => void react(m.id, emoji)}
                onReply={() => {
                  setEditing(null);
                  setReplyTo(m);
                }}
                onEdit={
                  m.mine && !m.id.startsWith("optimistic-")
                    ? () => {
                        setEditing(m);
                        setReplyTo(null);
                        setDraft(m.body ?? "");
                      }
                    : undefined
                }
                onDelete={
                  m.mine && !m.id.startsWith("optimistic-")
                    ? () => {
                        if (!window.confirm("Hapus pesan ini?")) return;
                        void (async () => {
                          await createClient()
                            .from("messages")
                            .update({ deleted_at: new Date().toISOString() })
                            .eq("id", m.id);
                          await reloadRoom(activeId);
                        })();
                      }
                    : undefined
                }
              />
            ))
          )}

          {typers.length > 0 ? (
            <div className="flex items-center gap-2 px-4 py-1 text-xs text-muted">
              <span className="flex gap-0.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-muted"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
              {typers.join(", ")} lagi ngetik
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="shrink-0 border-t border-line p-3">
          {sendError ? (
            <p role="alert" className="mb-2 text-xs text-danger">{sendError}</p>
          ) : null}

          {recording ? (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-danger" />
              Merekam 0:{String(recSeconds).padStart(2, "0")}
              <button
                type="button"
                onClick={() => void stopRecording(false)}
                className="ml-auto text-muted hover:text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void stopRecording(true)}
                className="rounded-full bg-accent px-2.5 py-0.5 font-semibold text-accent-ink"
              >
                Kirim
              </button>
            </div>
          ) : null}

          {replyTo || editing ? (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-line bg-accent-soft px-3 py-1.5 text-xs">
              <ReplyIconMini />
              <span className="font-semibold">
                {editing ? "Edit pesan" : replyTo?.author}
              </span>
              <span className="truncate text-muted">
                {(editing ?? replyTo)?.body ?? "lampiran"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setEditing(null);
                  if (editing) setDraft(draftsRef.current[activeId] ?? "");
                }}
                aria-label="Batal"
                className="ml-auto text-muted hover:text-ink"
              >
                <CloseIcon width={12} height={12} />
              </button>
            </div>
          ) : null}

          {gifOpen ? (
            <div className="mb-2 rounded-xl border border-line bg-canvas-elev p-2">
              {process.env.NEXT_PUBLIC_GIPHY_API_KEY ? (
                <>
                  <input
                    value={gifQuery}
                    onChange={(e) => setGifQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void searchGifs(gifQuery);
                      }
                    }}
                    placeholder="Cari GIF, tekan Enter..."
                    className="h-8 w-full rounded-lg border border-line bg-canvas px-2 text-xs outline-none focus:border-accent"
                  />
                  <div className="mt-2 grid grid-cols-4 gap-1">
                    {gifs.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => void sendGif(g.url)}
                        aria-label="Kirim GIF"
                        className="overflow-hidden rounded-md"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={g.preview} alt="" className="h-16 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="px-1 py-1 text-xs leading-relaxed text-muted">
                  GIF butuh{" "}
                  <span className="font-mono">NEXT_PUBLIC_GIPHY_API_KEY</span> di
                  .env.local. Isi key-nya terus restart dev server.
                </p>
              )}
            </div>
          ) : null}

          {mentionSuggestions.length > 0 ? (
            <div className="mb-2 flex flex-wrap gap-1 rounded-xl border border-line bg-canvas-elev p-2">
              {mentionSuggestions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setDraft((d) =>
                      d.replace(/@[\w.-]*$/, `@${m.handle ?? m.name} `),
                    )
                  }
                  className="rounded-full bg-panel-2 px-2.5 py-1 text-xs hover:text-accent"
                >
                  @{m.handle ?? m.name}
                </button>
              ))}
            </div>
          ) : null}

          {emojiOpen ? (
            <div className="mb-2 flex items-center gap-1 rounded-xl border border-line bg-canvas-elev px-2 py-1.5">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setDraft((d) => d + e)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-base hover:bg-panel-2"
                  aria-label={`Tambah emoji ${e}`}
                >
                  {e}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex items-end gap-1.5 rounded-2xl border border-line bg-canvas-elev px-3 py-2 focus-within:border-accent/60">
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void attach(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Lampirkan file"
              className="tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink md:h-7 md:w-7"
            >
              <ClipIcon width={17} height={17} />
            </button>
            <button
              type="button"
              onClick={() => setEmojiOpen((e) => !e)}
              aria-label="Pilih emoji"
              aria-expanded={emojiOpen}
              className={`tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-panel-2 hover:text-ink md:h-7 md:w-7 ${emojiOpen ? "text-accent" : "text-muted"}`}
            >
              <SmileIcon width={17} height={17} />
            </button>
            <button
              type="button"
              onClick={() => setGifOpen((g) => !g)}
              aria-label="GIF"
              aria-expanded={gifOpen}
              className={`tap-target flex h-10 shrink-0 items-center rounded-full px-1.5 font-mono text-[11px] font-bold hover:bg-panel-2 hover:text-ink md:h-7 ${gifOpen ? "text-accent" : "text-muted"}`}
            >
              GIF
            </button>
            <button
              type="button"
              onClick={() =>
                recording ? void stopRecording(true) : void startRecording()
              }
              aria-label={recording ? "Stop dan kirim voice note" : "Rekam voice note"}
              className={`tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-panel-2 md:h-7 md:w-7 ${recording ? "text-danger" : "text-muted hover:text-ink"}`}
            >
              <MicIcon width={17} height={17} />
            </button>
            <textarea
              rows={1}
              aria-label="Tulis pesan"
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={(e) => {
                const finePointer = window.matchMedia("(pointer: fine)").matches;
                if (e.key === "Enter" && !e.shiftKey && finePointer) {
                  e.preventDefault();
                  void send();
                }
              }}
              disabled={activeRoom.announcementOnly && myRole !== "admin"}
              placeholder={
                activeRoom.announcementOnly && myRole !== "admin"
                  ? "Room pengumuman: cuma admin yang bisa kirim"
                  : editing
                    ? "Edit pesan..."
                    : `Ketik sesuatu di ${activeRoom.kind === "channel" ? `#${activeRoom.name}` : activeRoom.name}...`
              }
              className="no-scrollbar max-h-24 flex-1 resize-none bg-transparent py-1.5 text-base outline-none placeholder:text-muted md:py-1 md:text-sm"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={!draft.trim() || activeRoom.announcementOnly && myRole !== "admin"}
              aria-label="Kirim pesan"
              className="tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-opacity disabled:opacity-40 md:h-8 md:w-8"
            >
              <SendIcon width={15} height={15} />
            </button>
          </div>
          <p className="mt-1.5 hidden px-1 font-mono text-xs text-muted md:block">
            Enter buat kirim · Shift+Enter baris baru
          </p>
        </div>

        <nav
          aria-label="Navigasi mobile"
          className="flex shrink-0 items-stretch border-t border-line bg-canvas-elev pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <MobileTab
            label="Room"
            badge={Object.values(unread).reduce((sum, n) => sum + n, 0)}
            onClick={() => setMobileRoomsOpen(true)}
            icon={<UsersIcon width={19} height={19} />}
          />
          <MobileTab
            label="Cari"
            onClick={() => setPaletteOpen(true)}
            icon={<SearchIcon width={19} height={19} />}
          />
          <MobileTab
            label="Bikin"
            onClick={() => setCreateOpen(true)}
            icon={<PlusIcon width={19} height={19} />}
          />
          <MobileTab
            label="Kamu"
            onClick={() => {
              setSettingsTab("profile");
              setSettingsOpen(true);
            }}
            icon={
              <Avatar
                name={live.profile.name}
                color={live.profile.color}
                src={live.profile.avatar}
                size="sm"
              />
            }
          />
        </nav>
      </main>

      <aside className="hidden w-56 shrink-0 flex-col border-l border-line bg-canvas-elev lg:flex">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Member · {roomMembers.length}
          </span>
          <div className="flex items-center gap-1 text-muted">
            {myRole === "admin" ? (
              <button
                type="button"
                onClick={() => void openInvite()}
                aria-label="Undang member"
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-panel-2 hover:text-ink"
              >
                <PlusIcon width={14} height={14} />
              </button>
            ) : null}
            <ChevronDownIcon width={14} height={14} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {(live.joinRequestsByRoom[activeId] ?? []).length > 0 ? (
            <div className="mb-3 rounded-lg border border-line bg-panel p-2">
              <p className="px-1 pb-1 font-mono text-xs uppercase tracking-wider text-accent">
                Minta join
              </p>
              {(live.joinRequestsByRoom[activeId] ?? []).map((m) => (
                <div key={m.id} className="flex items-center gap-2 px-1 py-1">
                  <Avatar name={m.name} color={m.color} src={m.avatar} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-xs">{m.name}</span>
                  <button
                    type="button"
                    onClick={() => void resolveRequest(m.id, true)}
                    aria-label={`Acc ${m.name}`}
                    className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink"
                  >
                    acc
                  </button>
                  <button
                    type="button"
                    onClick={() => void resolveRequest(m.id, false)}
                    aria-label={`Tolak ${m.name}`}
                    className="rounded-full bg-panel-2 px-2 py-0.5 text-xs font-bold text-muted"
                  >
                    tolak
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <p className="px-2 pb-1 font-mono text-xs uppercase tracking-wider text-muted">
            Online · {onlineMembers.length}
          </p>
          {onlineMembers.map((m) => renderMemberRow(m))}
          {otherMembers.length > 0 ? (
            <>
              <p className="px-2 pb-1 pt-4 font-mono text-xs uppercase tracking-wider text-muted">
                Offline
              </p>
              {otherMembers.map((m) => renderMemberRow(m))}
            </>
          ) : null}
          <button
            type="button"
            onClick={() =>
              setConfirmAction({
                title: "Keluar dari room ini?",
                body: "Kamu bakal keluar dari room dan harus diundang lagi buat balik.",
                label: "Keluar",
                run: () => void leaveRoom(),
              })
            }
            className="mt-6 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-muted hover:bg-panel-2 hover:text-danger"
          >
            <LogOutIcon width={13} height={13} />
            Keluar dari room ini
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {createOpen ? (
          <Modal title="Ngobrol sama siapa?" onClose={() => setCreateOpen(false)}>
            <div className="mb-4 flex gap-1 rounded-xl bg-canvas-elev p-1">
              {(
                [
                  ["room", "Room baru"],
                  ["dm", "1-on-1"],
                  ["explore", "Jelajah"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    id === "explore" ? void openExplore() : setCreateTab(id)
                  }
                  className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                    createTab === id
                      ? "bg-accent text-accent-ink"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {createTab === "room" ? (
              <form onSubmit={createGroup} className="flex flex-col gap-4">
                <Field
                  label="Nama room"
                  value={newName}
                  onChange={setNewName}
                  placeholder="misal: gosip-lingkaran"
                />
                <Field
                  label="Topik (opsional)"
                  value={newTopic}
                  onChange={setNewTopic}
                  placeholder="lagi bahas apa di sini"
                />
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-xs uppercase tracking-wider text-muted">
                    Siapa yang bisa masuk
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas-elev p-1">
                    {(["private", "public"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setNewVisibility(v)}
                        className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                          newVisibility === v
                            ? "bg-accent text-accent-ink"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {v === "private" ? "Privat (invite)" : "Publik (perlu acc)"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-xs uppercase tracking-wider text-muted">
                      Batas member
                    </span>
                    <input
                      type="number"
                      min={2}
                      max={1000}
                      value={newMax}
                      onChange={(e) => setNewMax(e.target.value)}
                      className="h-10 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none focus:border-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-xs uppercase tracking-wider text-muted">
                      Slow mode (detik)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={3600}
                      value={newSlow}
                      onChange={(e) => setNewSlow(e.target.value)}
                      className="h-10 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none focus:border-accent"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={newAnnouncement}
                    onChange={(e) => setNewAnnouncement(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Mode pengumuman (cuma admin yang bisa kirim)
                </label>
                <button
                  type="submit"
                  disabled={busy || newName.trim().length < 2}
                  className="mt-1 h-11 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110 disabled:opacity-50"
                >
                  {busy ? "Sebentar..." : "Bikin room"}
                </button>
              </form>
            ) : null}

            {createTab === "dm" ? (
              <div className="flex flex-col gap-3">
                <input
                  autoFocus
                  value={userQuery}
                  onChange={(e) => void searchUsers(e.target.value)}
                  placeholder="Cari username..."
                  className="h-10 rounded-xl border border-line bg-canvas-elev px-3 text-sm outline-none placeholder:text-muted focus:border-accent"
                />
                <div className="flex max-h-64 flex-col overflow-y-auto">
                  {userResults.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => void startDm(u.id)}
                      className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-panel-2"
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: u.avatar_color }}
                        aria-hidden="true"
                      >
                        {u.username.charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">
                          {u.display_name ?? u.username}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-muted">
                          @{u.username}
                        </span>
                      </span>
                      <span className="ml-auto font-mono text-xs text-muted">chat</span>
                    </button>
                  ))}
                  {userQuery.trim() && userResults.length === 0 ? (
                    <p className="px-2 py-3 text-xs text-muted">
                      Nggak ada user dengan nama itu.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {createTab === "explore" ? (
              <div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
                {publicRooms.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-muted">Belum ada room publik.</p>
                ) : null}
                {publicRooms.map((r) => {
                  const joined = live.rooms.some((lr) => lr.id === r.id);
                  const requested = requestedIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-panel-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          # {r.name ?? "room"}
                        </p>
                        {r.topic ? (
                          <p className="truncate text-xs text-muted">{r.topic}</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          joined
                            ? goToRoom(r.id)
                            : requested
                              ? undefined
                              : void requestJoin(r.id)
                        }
                        disabled={!joined && requested}
                        className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-ink disabled:bg-panel-2 disabled:text-muted"
                      >
                        {joined ? "Masuk" : requested ? "Nunggu acc" : "Minta join"}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </Modal>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {invite ? (
          <Modal
            title="Link undangan"
            onClose={() => goToRoom(invite.roomId)}
          >
          <p className="text-xs leading-relaxed text-muted">
            Share link ini ke circle kamu. Siapa aja yang buka dan login bakal
            langsung join room.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-canvas-elev px-3 py-2">
            <span className="min-w-0 flex-1 truncate font-mono text-xs">
              {invite.link}
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(invite.link);
                setCopied(true);
              }}
              className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-ink"
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => goToRoom(invite.roomId)}
            className="mt-4 h-10 w-full rounded-xl border border-line text-sm font-semibold hover:border-accent/50 hover:text-accent"
          >
            Buka room
          </button>
          </Modal>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {mobileRoomsOpen ? (
          <Sheet
            title="Room"
            subtitle={`${live.rooms.length} room · pilih buat pindah`}
            onClose={() => setMobileRoomsOpen(false)}
          >
            <div className="flex gap-2 px-1 pb-3">
              <button
                type="button"
                onClick={() => {
                  setMobileRoomsOpen(false);
                  setCreateTab("room");
                  setCreateOpen(true);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-semibold text-accent-ink active:scale-[0.98]"
              >
                <PlusIcon width={14} height={14} /> Room baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileRoomsOpen(false);
                  setCreateTab("dm");
                  setCreateOpen(true);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-xs font-semibold text-muted active:scale-[0.98]"
              >
                <UsersIcon width={14} height={14} /> DM baru
              </button>
            </div>

            <p className="px-2.5 pb-1 font-mono text-xs uppercase tracking-wider text-muted">
              Ruang
            </p>
            <div className="[&_button]:py-3">
              {channelRooms.map((room) => (
                <RoomButton
                  key={room.id}
                  room={room}
                  active={room.id === activeId}
                  unread={unread[room.id] ?? 0}
                  draft={Boolean(drafts[room.id]?.trim())}
                  onClick={() => {
                    selectRoom(room.id);
                    setMobileRoomsOpen(false);
                  }}
                />
              ))}
            </div>

            {dmRooms.length > 0 ? (
              <>
                <p className="px-2.5 pb-1 pt-4 font-mono text-xs uppercase tracking-wider text-muted">
                  DM
                </p>
                <div className="[&_button]:py-3">
                  {dmRooms.map((room) => (
                    <RoomButton
                      key={room.id}
                      room={room}
                      active={room.id === activeId}
                      unread={unread[room.id] ?? 0}
                      draft={Boolean(drafts[room.id]?.trim())}
                      onClick={() => {
                        selectRoom(room.id);
                        setMobileRoomsOpen(false);
                      }}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </Sheet>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {mobileMembersOpen ? (
          <Sheet
            title="Member"
            subtitle={`${roomMembers.length} orang di ${activeRoom.name}`}
            onClose={() => setMobileMembersOpen(false)}
          >
            {myRole === "admin" ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMembersOpen(false);
                  void openInvite();
                }}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-xs font-semibold text-muted active:scale-[0.98]"
              >
                <PlusIcon width={14} height={14} /> Undang member
              </button>
            ) : null}

            {(live.joinRequestsByRoom[activeId] ?? []).length > 0 ? (
              <div className="mb-3 rounded-xl border border-line bg-panel p-2">
                <p className="px-1 pb-1 font-mono text-xs uppercase tracking-wider text-accent">
                  Minta join
                </p>
                {(live.joinRequestsByRoom[activeId] ?? []).map((m) => (
                  <div key={m.id} className="flex items-center gap-2 px-1 py-1.5">
                    <Avatar name={m.name} color={m.color} src={m.avatar} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-xs">{m.name}</span>
                    <button
                      type="button"
                      onClick={() => void resolveRequest(m.id, true)}
                      aria-label={`Acc ${m.name}`}
                      className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-ink"
                    >
                      acc
                    </button>
                    <button
                      type="button"
                      onClick={() => void resolveRequest(m.id, false)}
                      aria-label={`Tolak ${m.name}`}
                      className="rounded-full bg-panel-2 px-2.5 py-1 text-xs font-bold text-muted"
                    >
                      tolak
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <p className="px-2 pb-1 font-mono text-xs uppercase tracking-wider text-muted">
              Online · {onlineMembers.length}
            </p>
            {onlineMembers.map((m) => renderMemberRow(m))}
            {otherMembers.length > 0 ? (
              <>
                <p className="px-2 pb-1 pt-4 font-mono text-xs uppercase tracking-wider text-muted">
                  Offline
                </p>
                {otherMembers.map((m) => renderMemberRow(m))}
              </>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setMobileMembersOpen(false);
                setConfirmAction({
                  title: "Keluar dari room ini?",
                  body: "Kamu bakal keluar dari room dan harus diundang lagi buat balik.",
                  label: "Keluar",
                  run: () => void leaveRoom(),
                });
              }}
              className="mt-5 flex w-full items-center gap-2 rounded-lg px-2 py-2.5 text-xs text-muted active:bg-panel-2 active:text-danger"
            >
              <LogOutIcon width={13} height={13} />
              Keluar dari room ini
            </button>
          </Sheet>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {settingsOpen ? (
          <ProfileSettings
            userId={live.userId}
            initial={{
              username: live.profile.handle ?? "",
              displayName: live.profile.name,
              color: live.profile.color,
              avatarUrl: live.profile.avatar ?? null,
            }}
            initialTab={settingsTab}
            onClose={() => setSettingsOpen(false)}
            onSaved={() => {
              setSettingsOpen(false);
              router.refresh();
            }}
            onLogout={() => void logout()}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {paletteOpen ? (
          <CommandPalette
            rooms={live.rooms}
            activeId={activeId}
            onClose={() => setPaletteOpen(false)}
            onSelectRoom={(id) => selectRoom(id)}
            onCreateRoom={() => setCreateOpen(true)}
            onSearch={() => setSearchOpen(true)}
            onOpenSettings={(tab) => {
              setSettingsTab(tab ?? "profile");
              setSettingsOpen(true);
            }}
            onOpenShortcuts={() => setShortcutsOpen(true)}
            onToggleTheme={toggleTheme}
            onLogout={() => void logout()}
            onInstall={
              installReady
                ? () => {
                    const event = installEvent.current;
                    if (!event) return;
                    void event.prompt();
                    installEvent.current = null;
                    setInstallReady(false);
                  }
                : undefined
            }
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {shortcutsOpen ? (
          <ShortcutSheet onClose={() => setShortcutsOpen(false)} />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {confirmAction ? (
          <Modal
            title={confirmAction.title}
            onClose={() => setConfirmAction(null)}
          >
            <p className="text-sm leading-relaxed text-muted">
              {confirmAction.body}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="h-10 flex-1 rounded-xl border border-line text-sm font-semibold text-muted transition-colors hover:text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const run = confirmAction.run;
                  setConfirmAction(null);
                  run();
                }}
                className="h-10 flex-1 rounded-xl border border-danger/40 bg-danger/10 text-sm font-semibold text-danger transition-colors hover:bg-danger/20"
              >
                {confirmAction.label}
              </button>
            </div>
          </Modal>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function MemberRow({
  member,
  isMe,
  myRole,
  menuOpen,
  onMenu,
  onDm,
  onRole,
  onKick,
  blocked,
  onBlock,
}: {
  member: Member;
  isMe: boolean;
  myRole: "admin" | "member";
  menuOpen: boolean;
  onMenu: () => void;
  onDm: () => void;
  onRole: () => void;
  onKick: () => void;
  blocked: boolean;
  onBlock: () => void;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onMenu}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-panel-2"
        aria-expanded={menuOpen}
      >
        <Avatar name={member.name} color={member.color} src={member.avatar} status={member.status} size="sm" />
        <span className="min-w-0 flex-1 truncate text-xs">
          {member.name}
          {member.handle ? (
            <span className="ml-1 font-mono text-[10px] text-muted">
              @{member.handle}
            </span>
          ) : null}
          {isMe ? " (kamu)" : ""}
        </span>
        {member.role === "admin" ? (
          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-accent">
            admin
          </span>
        ) : null}
      </button>
      {menuOpen ? (
        <div className="ml-8 mt-1 flex flex-col items-start gap-0.5 rounded-lg border border-line bg-panel p-1.5">
          {!isMe ? (
            <button
              type="button"
              onClick={onDm}
              className="w-full rounded-md px-2 py-1 text-left text-xs text-muted hover:bg-panel-2 hover:text-ink"
            >
              Chat DM
            </button>
          ) : null}
          {myRole === "admin" && !isMe ? (
            <>
              <button
                type="button"
                onClick={onRole}
                className="w-full rounded-md px-2 py-1 text-left text-xs text-muted hover:bg-panel-2 hover:text-ink"
              >
                {member.role === "admin" ? "Cabut admin" : "Jadikan admin"}
              </button>
              <button
                type="button"
                onClick={onKick}
                className="w-full rounded-md px-2 py-1 text-left text-xs text-danger hover:bg-panel-2"
              >
                Keluarkan dari room
              </button>
            </>
          ) : null}
          {!isMe ? (
            <button
              type="button"
              onClick={onBlock}
              className="w-full rounded-md px-2 py-1 text-left text-xs text-muted hover:bg-panel-2 hover:text-ink"
            >
              {blocked ? "Buka blokir" : "Blokir user"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function MobileTab({
  label,
  icon,
  onClick,
  badge,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-muted transition-colors active:bg-panel-2 active:text-ink"
    >
      <span className="relative flex h-6 items-center justify-center">
        {icon}
        {badge ? (
          <span className="absolute -right-3 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-accent-ink">
            {badge > 99 ? "99+" : badge}
          </span>
        ) : null}
      </span>
      {label}
    </button>
  );
}

function ReplyIconMini() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-accent"
      aria-hidden="true"
    >
      <path d="M9 7 4 12l5 5" />
      <path d="M4 12h9a7 7 0 0 1 7 7" />
    </svg>
  );
}
