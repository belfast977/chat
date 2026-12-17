"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  ClipIcon,
  CloseIcon,
  DoubleCheckIcon,
  EditIcon,
  HashIcon,
  PinIcon,
  PlayIcon,
  PlusIcon,
  ReplyIcon,
  SearchIcon,
  SendIcon,
  SmileIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/ui/icons";
import {
  members,
  rooms as seedRooms,
  type Message,
  type Room,
  type Status,
} from "@/lib/chat-data";
import { Onboarding } from "@/components/chat/onboarding";
import {
  saveChat,
  useChat,
  useProfile,
  type ChatSnapshot,
  type Profile,
} from "@/lib/local-persist";

const EMOJIS = ["🔥", "😭", "🤝", "👀", "💀", "🍳"];

const EMPTY_MESSAGES: Message[] = [];

const statusColor: Record<Status, string> = {
  online: "bg-mint",
  idle: "bg-[#f5b73c]",
  offline: "bg-muted/40",
};

export function Avatar({
  name,
  color,
  status,
  size = "md",
  src,
}: {
  name: string;
  color: string;
  status?: Status;
  size?: "sm" | "md" | "lg";
  src?: string;
}) {
  const dims =
    size === "sm" ? "h-6 w-6 text-xs" : size === "lg" ? "h-10 w-10 text-sm" : "h-8 w-8 text-xs";
  return (
    <span className="relative inline-flex shrink-0">
      {src ? (
        <span
          className={`rounded-full bg-cover bg-center ${dims}`}
          style={{ backgroundImage: `url(${src})` }}
          aria-hidden="true"
        />
      ) : (
        <span
          className={`flex items-center justify-center rounded-full font-bold text-white ${dims}`}
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      {status ? (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-canvas-elev ${statusColor[status]}`}
        />
      ) : null}
    </span>
  );
}

export function RoomButton({
  room,
  active,
  unread,
  draft,
  onClick,
}: {
  room: Room;
  active: boolean;
  unread: number;
  draft?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
        active
          ? "bg-accent-soft font-semibold text-accent"
          : "text-muted hover:bg-panel-2 hover:text-ink"
      }`}
    >
      {room.kind === "channel" ? (
        <HashIcon width={16} height={16} className="shrink-0 opacity-70" />
      ) : (
        <Avatar
          name={room.name}
          color={room.color ?? "#555"}
          status={room.status}
          size="sm"
        />
      )}
      <span className="flex-1 truncate">{room.name}</span>
      {draft ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80"
          title="Ada draft pesan"
        />
      ) : null}
      {unread > 0 ? (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-accent-ink">
          {unread}
        </span>
      ) : null}
    </button>
  );
}

function Waveform({ playing }: { playing: boolean }) {
  const bars = [6, 12, 8, 16, 10, 14, 7, 12, 9, 15, 6, 11, 8, 13];
  return (
    <span className="flex items-end gap-0.5" aria-hidden="true">
      {bars.map((h, i) => (
        <span
          key={i}
          className={`w-0.5 rounded-full transition-opacity ${playing ? "opacity-100" : "opacity-50"}`}
          style={{ height: `${h}px`, background: "currentColor" }}
        />
      ))}
    </span>
  );
}

function renderBody(text: string, mine: boolean) {
  return text.split(/(@[\w.-]+)/g).map((part, i) =>
    part.startsWith("@") ? (
      <span
        key={i}
        className={`rounded px-0.5 font-semibold ${
          mine ? "bg-black/15" : "bg-accent-soft text-accent"
        }`}
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function MessageRow({
  message,
  onReact,
  onReply,
  onEdit,
  onDelete,
  read,
}: {
  message: Message;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  read?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const reduce = useReducedMotion();

  function toggleVoice() {
    const audio = audioRef.current;
    if (!audio) {
      setPlaying((p) => !p);
      return;
    }
    if (audio.paused) {
      void audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
      className={`group flex gap-3 px-4 py-1.5 ${message.mine ? "flex-row-reverse" : ""}`}
    >
      <Avatar name={message.author} color={message.color} src={message.avatar} />
      <div className={`flex min-w-0 max-w-[min(85%,42rem)] flex-col gap-1 ${message.mine ? "items-end" : ""}`}>
        <div className={`flex items-baseline gap-2 ${message.mine ? "flex-row-reverse" : ""}`}>
          <span className="text-xs font-semibold">{message.author}</span>
          <span className="font-mono text-xs text-muted">{message.time}</span>
        </div>

        {message.reply ? (
          <div className="flex items-center gap-1.5 rounded-lg bg-accent-soft px-2 py-1 text-xs text-muted">
            <ReplyIcon width={11} height={11} className="shrink-0 text-accent" />
            <span className="font-semibold">{message.reply.author}</span>
            <span className="truncate">{message.reply.body}</span>
          </div>
        ) : null}

        <div
          className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
            message.mine
              ? "rounded-tr-sm bg-accent text-accent-ink"
              : "rounded-tl-sm bg-panel-2 text-ink"
          }`}
        >
          {message.body ? (
            /^https?:\/\/\S+\.gif(?:\?\S*)?$/i.test(message.body) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={message.body} alt="GIF" className="max-h-56 rounded-lg" />
            ) : (
              <p className="whitespace-pre-wrap">
                {renderBody(message.body, Boolean(message.mine))}
              </p>
            )
          ) : null}

          {message.attachment?.kind === "file" ? (
            <div className="mt-1 flex items-center gap-2.5 rounded-xl border border-black/10 bg-black/10 px-3 py-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
                <ClipIcon width={15} height={15} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{message.attachment.name}</p>
                <p className="font-mono text-xs opacity-70">{message.attachment.meta}</p>
              </div>
            </div>
          ) : null}

          {message.attachment?.kind === "voice" ? (
            <>
              {message.attachment.src ? (
                <audio
                  ref={audioRef}
                  src={message.attachment.src}
                  onEnded={() => setPlaying(false)}
                  className="hidden"
                />
              ) : null}
              <button
                type="button"
                onClick={toggleVoice}
                className="mt-1 flex items-center gap-2.5"
                aria-label={playing ? "Jeda voice note" : "Putar voice note"}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
                  <PlayIcon width={14} height={14} />
                </span>
                <Waveform playing={playing} />
                <span className="font-mono text-xs opacity-70">
                  {message.attachment.duration}
                </span>
              </button>
            </>
          ) : null}

          {message.mine ? (
            <span
              className="ml-1 inline-flex translate-y-0.5 items-center"
              title={read ? "Dibaca" : "Terkirim"}
            >
              <CheckIcon width={12} height={12} />
              <DoubleCheckIcon
                width={12}
                height={12}
                className={`-ml-1 ${read ? "" : "opacity-50"}`}
              />
            </span>
          ) : null}
        </div>

        <div className={`flex flex-wrap items-center gap-1 ${message.mine ? "justify-end" : ""}`}>
          {message.reactions?.map((r) => (
            <button
              key={r.emoji}
              type="button"
              onClick={() => onReact(r.emoji)}
              className="flex items-center gap-1 rounded-full border border-line bg-canvas-elev px-2 py-0.5 text-xs transition-colors hover:border-accent/60"
            >
              <span aria-hidden="true">{r.emoji}</span>
              <span className="text-muted">{r.count}</span>
            </button>
          ))}
          <div className="flex items-center gap-1 opacity-100 transition-opacity focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={onReply}
              aria-label={`Balas pesan ${message.author}`}
              className="tap-target flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink md:h-6 md:w-6"
            >
              <ReplyIcon width={13} height={13} />
            </button>
            <button
              type="button"
              onClick={() => onReact("🔥")}
              aria-label="Kasih reaksi api"
              className="tap-target flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink md:h-6 md:w-6"
            >
              <SmileIcon width={13} height={13} />
            </button>
            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                aria-label="Edit pesan"
                className="flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink"
              >
                <EditIcon width={13} height={13} />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                aria-label="Hapus pesan"
                className="flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-danger"
              >
                <TrashIcon width={13} height={13} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ShellSkeleton() {
  return (
    <div className="flex h-dvh overflow-hidden bg-canvas" aria-hidden="true">
      <div className="hidden w-60 shrink-0 flex-col gap-3 border-r border-line bg-canvas-elev p-3 md:flex">
        <div className="h-9 w-32 animate-pulse rounded-lg bg-panel-2" />
        <div className="mt-4 flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded-lg bg-panel-2"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="h-14 shrink-0 border-b border-line" />
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 p-4 pt-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-panel-2" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-3 w-24 animate-pulse rounded bg-panel-2" />
                <div className="h-16 animate-pulse rounded-2xl bg-panel-2" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-20 shrink-0 border-t border-line" />
      </div>
    </div>
  );
}

export function ChatShell() {
  const profile = useProfile();
  const savedChat = useChat();

  if (profile === undefined || savedChat === undefined) {
    return <ShellSkeleton />;
  }

  return <ChatRoom profile={profile} savedChat={savedChat} />;
}

function ChatRoom({
  profile,
  savedChat,
}: {
  profile: Profile | null;
  savedChat: ChatSnapshot | null;
}) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [activeId, setActiveId] = useState("meme-lab");
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, Message[]>>(
    () =>
      savedChat?.messagesByRoom ??
      Object.fromEntries(seedRooms.map((r) => [r.id, r.messages])),
  );
  const [unread, setUnread] = useState<Record<string, number>>(
    () =>
      savedChat?.unread ??
      Object.fromEntries(seedRooms.map((r) => [r.id, r.unread ?? 0])),
  );
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const activeRoom = seedRooms.find((r) => r.id === activeId) ?? seedRooms[0];
  const messages = messagesByRoom[activeId] ?? EMPTY_MESSAGES;

  const visibleMessages = useMemo(() => {
    if (!query.trim()) return messages;
    const q = query.toLowerCase();
    return messages.filter(
      (m) =>
        m.body?.toLowerCase().includes(q) ||
        m.author.toLowerCase().includes(q) ||
        m.attachment?.kind === "file" && m.attachment.name.toLowerCase().includes(q),
    );
  }, [messages, query]);

  const messageCount = messages.length;

  const displayName = profile?.name ?? "kamu";
  const displayColor = profile?.color ?? "#a83a14";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [activeId, messageCount]);

  useEffect(() => {
    saveChat({ messagesByRoom, unread });
  }, [messagesByRoom, unread]);

  function selectRoom(id: string) {
    setActiveId(id);
    setUnread((prev) => ({ ...prev, [id]: 0 }));
    setQuery("");
    setReplyTo(null);
  }

  function appendMessage(message: Message) {
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), message],
    }));
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    appendMessage({
      id: crypto.randomUUID(),
      author: displayName,
      color: displayColor,
      mine: true,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      body: text,
      reply: replyTo
        ? { author: replyTo.author, body: replyTo.body ?? "lampiran" }
        : undefined,
    });
    setDraft("");
    setReplyTo(null);
    setEmojiOpen(false);
  }

  function react(messageId: string, emoji: string) {
    setMessagesByRoom((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] ?? []).map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions?.find((r) => r.emoji === emoji);
        const reactions = existing
          ? (m.reactions ?? []).map((r) =>
              r.emoji === emoji ? { ...r, count: r.count + 1 } : r,
            )
          : [...(m.reactions ?? []), { emoji, count: 1 }];
        return { ...m, reactions };
      }),
    }));
  }

  function attach(file: File) {
    const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE";
    appendMessage({
      id: crypto.randomUUID(),
      author: displayName,
      color: displayColor,
      mine: true,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      attachment: {
        kind: "file",
        name: file.name,
        meta: `${(file.size / 1024 / 1024).toFixed(1)} MB · ${ext}`,
      },
    });
  }

  const channels = seedRooms.filter((r) => r.kind === "channel");
  const dms = seedRooms.filter((r) => r.kind === "dm");
  const onlineMembers = members.filter((m) => m.status === "online");
  const auxMembers = members.filter((m) => m.status !== "online");

  return (
    <>
      <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-canvas-elev md:flex">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <Logo />
          <button
            type="button"
            aria-label="Bikin room baru"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-panel-2 hover:text-ink"
          >
            <PlusIcon width={16} height={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Room">
          <p className="px-2.5 pb-1.5 font-mono text-xs uppercase tracking-wider text-muted">
            Ruang
          </p>
          <div className="flex flex-col gap-0.5">
            {channels.map((room) => (
              <RoomButton
                key={room.id}
                room={room}
                active={room.id === activeId}
                unread={unread[room.id] ?? 0}
                onClick={() => selectRoom(room.id)}
              />
            ))}
          </div>

          <p className="px-2.5 pb-1.5 pt-5 font-mono text-xs uppercase tracking-wider text-muted">
            DM
          </p>
          <div className="flex flex-col gap-0.5">
            {dms.map((room) => (
              <RoomButton
                key={room.id}
                room={room}
                active={room.id === activeId}
                unread={unread[room.id] ?? 0}
                onClick={() => selectRoom(room.id)}
              />
            ))}
          </div>
        </nav>

        <div className="flex items-center gap-2 border-t border-line p-3">
          <button
            type="button"
            onClick={() => setEditingProfile(true)}
            aria-label="Atur profil kamu"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left"
          >
            <Avatar name={displayName} color={displayColor} status="online" />
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">{displayName}</span>
              <span className="block truncate font-mono text-xs text-muted">
                online · atur profil
              </span>
            </span>
          </button>
          <ThemeToggle />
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
                status={activeRoom.status}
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
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink ${pinnedOpen ? "bg-panel-2 text-ink" : ""}`}
              >
                <PinIcon width={17} height={17} />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Bunyikan notifikasi" : "Bisukan notifikasi"}
              aria-pressed={muted}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink ${muted ? "text-danger" : ""}`}
            >
              <BellIcon width={17} height={17} />
            </button>
            <button
              type="button"
              aria-label="Daftar member"
              className="hidden h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-panel-2 hover:text-ink lg:flex"
            >
              <UsersIcon width={17} height={17} />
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

        <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2 md:hidden">
          {seedRooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => selectRoom(room.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                room.id === activeId
                  ? "bg-accent text-accent-ink"
                  : "bg-panel-2 text-muted"
              }`}
            >
              {room.kind === "channel" ? `#${room.name}` : room.name}
            </button>
          ))}
        </div>

        {pinnedOpen && activeRoom.kind === "channel" ? (
          <div className="flex items-center gap-2 border-b border-line bg-accent-soft/50 px-4 py-1.5 text-xs text-accent">
            <PinIcon width={13} height={13} />
            <span className="font-semibold">ara</span>
            <span className="truncate text-muted">
              aturan room: no repost dari instagram, no serius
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

        <div className="flex-1 overflow-y-auto py-3">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Hari ini
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          {visibleMessages.length === 0 ? (
            <div className="animate-pop flex flex-col items-center gap-2 px-6 py-16 text-center">
              {query ? (
                <SearchIcon width={22} height={22} className="text-muted" />
              ) : (
                <HashIcon width={22} height={22} className="text-muted" />
              )}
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
                onReact={(emoji) => react(m.id, emoji)}
                onReply={() => setReplyTo(m)}
              />
            ))
          )}
          <div ref={endRef} />
        </div>

        <div className="shrink-0 border-t border-line p-3">
          {replyTo ? (
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-line bg-accent-soft px-3 py-1.5 text-xs">
              <ReplyIcon width={12} height={12} className="text-accent" />
              <span className="font-semibold">{replyTo.author}</span>
              <span className="truncate text-muted">{replyTo.body ?? "lampiran"}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                aria-label="Batal balas"
                className="ml-auto text-muted hover:text-ink"
              >
                <CloseIcon width={12} height={12} />
              </button>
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
                if (file) attach(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Lampirkan file"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-panel-2 hover:text-ink"
            >
              <ClipIcon width={17} height={17} />
            </button>
            <button
              type="button"
              onClick={() => setEmojiOpen((e) => !e)}
              aria-label="Pilih emoji"
              aria-expanded={emojiOpen}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-panel-2 hover:text-ink ${emojiOpen ? "text-accent" : "text-muted"}`}
            >
              <SmileIcon width={17} height={17} />
            </button>
            <textarea
              rows={1}
              aria-label="Tulis pesan"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={`Ketik sesuatu di ${activeRoom.kind === "channel" ? `#${activeRoom.name}` : activeRoom.name}...`}
              className="max-h-24 flex-1 resize-none bg-transparent py-1 text-sm outline-none placeholder:text-muted"
            />
            <button
              type="button"
              onClick={send}
              disabled={!draft.trim()}
              aria-label="Kirim pesan"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-opacity disabled:opacity-40"
            >
              <SendIcon width={15} height={15} />
            </button>
          </div>
          <p className="mt-1.5 px-1 font-mono text-xs text-muted">
            Enter buat kirim · Shift+Enter baris baru
          </p>
        </div>
      </main>

      <aside className="hidden w-52 shrink-0 flex-col border-l border-line bg-canvas-elev lg:flex">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Member
          </span>
          <ChevronDownIcon width={14} height={14} className="text-muted" />
        </div>
        <div className="flex-1 overflow-y-auto px-2 py-3">
          <p className="px-2 pb-1 font-mono text-xs uppercase tracking-wider text-muted">
            Online · {onlineMembers.length}
          </p>
          {onlineMembers.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-panel-2">
              <Avatar name={m.name} color={m.color} status={m.status} size="sm" />
              <span className="text-xs">{m.name}</span>
            </div>
          ))}
          <p className="px-2 pb-1 pt-4 font-mono text-xs uppercase tracking-wider text-muted">
            Lainnya
          </p>
          {auxMembers.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 opacity-60 hover:bg-panel-2"
            >
              <Avatar name={m.name} color={m.color} status={m.status} size="sm" />
              <span className="text-xs">{m.name}</span>
            </div>
          ))}
        </div>
      </aside>
      </div>

      {!profile || editingProfile ? (
        <Onboarding
          initial={profile}
          onClose={profile ? () => setEditingProfile(false) : undefined}
        />
      ) : null}
    </>
  );
}
