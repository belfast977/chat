import Link from "next/link";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Press, SlideUp, Stagger } from "@/components/motion/motion";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  ArrowRightIcon,
  CheckIcon,
  ClipIcon,
  DoubleCheckIcon,
  HashIcon,
  LockIcon,
  MicIcon,
  SendIcon,
  SmileIcon,
  UsersIcon,
} from "@/components/ui/icons";

function Avatar({
  name,
  color,
  official = false,
}: {
  name: string;
  color: string;
  official?: boolean;
}) {
  if (official) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent">
        <LogoMark className="h-5 w-5 text-accent-ink [&_path:first-child]:fill-accent-ink" />
      </span>
    );
  }
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function Reaction({ emoji, count }: { emoji: string; count: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas-elev px-2 py-0.5 text-[11px] text-muted">
      <span aria-hidden="true">{emoji}</span>
      {count}
    </span>
  );
}

function Message({
  author,
  color,
  time,
  official = false,
  mine = false,
  delay = 0,
  reactions,
  children,
}: {
  author: string;
  color: string;
  time: string;
  official?: boolean;
  mine?: boolean;
  delay?: number;
  reactions?: { emoji: string; count: number }[];
  children: React.ReactNode;
}) {
  return (
    <div
      className={`animate-rise flex gap-3 ${mine ? "flex-row-reverse" : ""}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <Avatar name={author} color={color} official={official} />
      <div
        className={`flex min-w-0 max-w-[88%] flex-col gap-1 ${mine ? "items-end" : ""}`}
      >
        <div className={`flex items-baseline gap-2 ${mine ? "flex-row-reverse" : ""}`}>
          <span className="text-xs font-semibold">
            {author}
            {official ? (
              <span className="ml-1.5 rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                official
              </span>
            ) : null}
          </span>
          <span className="font-mono text-[11px] text-muted">{time}</span>
        </div>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            mine
              ? "rounded-tr-sm bg-accent text-accent-ink"
              : official
                ? "rounded-tl-sm border border-line bg-panel"
                : "rounded-tl-sm bg-panel-2"
          }`}
        >
          {children}
        </div>
        {reactions ? (
          <div className={`flex flex-wrap gap-1 ${mine ? "justify-end" : ""}`}>
            {reactions.map((r) => (
              <Reaction key={r.emoji} emoji={r.emoji} count={r.count} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SystemNote({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="animate-rise flex justify-center py-1">
      <span
        className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 text-center text-xs ${
          accent
            ? "border-accent/30 bg-accent-soft text-accent"
            : "border-line bg-canvas-elev text-muted"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

function TypingDots({ className = "bg-accent" }: { className?: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`typing-dot h-1.5 w-1.5 rounded-full ${className}`}
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </span>
  );
}

const featureMessages = [
  {
    author: "ara",
    color: "#2f4858",
    time: "20:41",
    delay: 200,
    title: "Realtime, nggak pake nunggu.",
    copy: "Pesan nongol seketika. Typing indicator, read receipt, semua jalan tanpa refresh.",
    visual: (
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-canvas-elev px-3 py-2 font-mono text-[11px] text-muted">
        <TypingDots />
        naya lagi ngetik
        <span className="ml-auto flex items-center gap-0.5 text-accent">
          <CheckIcon width={13} height={13} />
          <DoubleCheckIcon width={13} height={13} className="-ml-1" />
        </span>
      </div>
    ),
    reactions: [{ emoji: "🔥", count: 3 }],
  },
  {
    author: "bimo",
    color: "#5a3b6b",
    time: "20:43",
    delay: 350,
    title: "Grup tanpa drama.",
    copy: "Room, invite link, admin, mention. Rapi kayak Discord, ringan kayak chat biasa.",
    visual: (
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex -space-x-2" aria-hidden="true">
          {[
            { n: "A", c: "#2f4858" },
            { n: "B", c: "#5a3b6b" },
            { n: "N", c: "#4b5d3a" },
            { n: "R", c: "#8a4b2f" },
          ].map((a) => (
            <span
              key={a.n}
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-panel-2 text-[11px] font-bold text-white"
              style={{ backgroundColor: a.c }}
            >
              {a.n}
            </span>
          ))}
        </div>
        <span className="rounded-full bg-canvas-elev px-2 py-0.5 font-mono text-[11px] text-muted">
          #musik
        </span>
        <span className="rounded-full bg-canvas-elev px-2 py-0.5 font-mono text-[11px] text-muted">
          #meme-lab
        </span>
      </div>
    ),
    reactions: [{ emoji: "🤝", count: 2 }],
  },
  {
    author: "naya",
    color: "#4b5d3a",
    time: "20:45",
    delay: 500,
    title: "Privat, titik.",
    copy: "DM kamu end-to-end encrypted. Server cuma numpang lewat, nggak bisa baca isinya.",
    visual: (
      <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-canvas-elev px-3 py-2 font-mono text-xs text-muted">
        <LockIcon width={13} height={13} className="text-accent" />
        E2EE aktif · cuma kamu & lawan bicara
      </div>
    ),
    reactions: [{ emoji: "😭", count: 1 }],
  },
  {
    author: "raka",
    color: "#8a4b2f",
    time: "20:47",
    delay: 650,
    title: "Buka browser, langsung gas.",
    copy: "Gambar, file, voice note, reaksi. Semua ada tanpa install apa-apa.",
    visual: (
      <div className="mt-3 flex items-center gap-3 text-muted">
        <span className="flex items-center gap-1 font-mono text-[11px]">
          <ClipIcon width={14} height={14} /> file
        </span>
        <span className="flex items-center gap-1 font-mono text-[11px]">
          <MicIcon width={14} height={14} /> voice
        </span>
        <span className="flex items-center gap-1 font-mono text-[11px]">
          <SmileIcon width={14} height={14} /> reaksi
        </span>
      </div>
    ),
    reactions: [{ emoji: "💀", count: 4 }],
  },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Logo />
            <span className="hidden h-5 w-px bg-line sm:block" />
            <span className="hidden min-w-0 items-center gap-1.5 sm:flex">
              <HashIcon width={15} height={15} className="text-muted" />
              <span className="truncate text-sm font-semibold">yapping-hq</span>
              <span className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                12 online
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-semibold transition-colors hover:border-accent/50 hover:text-accent"
            >
              Masuk
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Stagger className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-10 pt-6">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Hari ini
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <SystemNote>ara bikin room ini buat ngenalin Yapping</SystemNote>

          <Message
            author="Yapping"
            color="#e14e1d"
            official
            time="20:40"
            reactions={[
              { emoji: "🔥", count: 128 },
              { emoji: "🫶", count: 42 },
            ]}
          >
            <h1 className="max-w-xl text-balance font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              Ngobrol rame,{" "}
              <span className="text-accent">tanpa ribet.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Yapping itu tempat DM dan grup buat circle kamu: ringan, playful,
              privat. Bikin room, lempar meme, voice note, apa aja. No install,
              no drama server.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Press>
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110"
                >
                  Gaskeun, gratis
                  <ArrowRightIcon width={15} height={15} />
                </Link>
              </Press>
              <Press>
                <Link
                  href="/app"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent/50 hover:text-accent"
                >
                  Kepo dulu
                </Link>
              </Press>
            </div>
          </Message>

          {featureMessages.map((f) => (
            <Message
              key={f.author}
              author={f.author}
              color={f.color}
              time={f.time}
              delay={f.delay}
              reactions={f.reactions}
            >
              <p className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                {f.title}
              </p>
              <p className="mt-1 text-sm text-muted">{f.copy}</p>
              {f.visual}
            </Message>
          ))}

          <Message
            author="kamu"
            color="#a83a14"
            mine
            time="20:49"
            delay={800}
            reactions={[{ emoji: "🤝", count: 1 }]}
          >
            oke oke, ini yang tadi gue cari. chat ringan tapi nggak murahan
          </Message>

          <SystemNote accent>
            <LockIcon width={12} height={12} />
            DM di sini E2EE · cuma kamu dan lawan bicara yang bisa baca
          </SystemNote>

          <Message
            author="Yapping"
            color="#e14e1d"
            official
            time="20:50"
            delay={950}
          >
            <p className="font-display text-lg font-semibold tracking-tight sm:text-xl">
              Ya udah, segitu dulu.
            </p>
            <p className="mt-1 text-sm text-muted">
              Gas join circle kamu, bikin room pertama, dan mulai yapping.
            </p>
            <Link
              href="/signup"
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink transition-[filter] hover:brightness-110"
            >
              Masuk ke Yapping
              <ArrowRightIcon width={14} height={14} />
            </Link>
          </Message>

          <div className="pt-4">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-line pt-5 font-mono text-[11px] text-muted">
              <span className="flex items-center gap-1.5">
                <UsersIcon width={12} height={12} />
                circle aman
              </span>
              <a href="/login" className="transition-colors hover:text-ink">
                Masuk
              </a>
              <a href="/signup" className="transition-colors hover:text-ink">
                Daftar
              </a>
              <span>© 2026 Yapping</span>
            </div>
          </div>
        </Stagger>
      </main>

      <div className="sticky bottom-0 z-30 border-t border-line bg-canvas px-4 py-3">
        <SlideUp className="mx-auto w-full max-w-3xl">
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-canvas-elev px-3 py-2">
            <SmileIcon width={17} height={17} className="shrink-0 text-muted" />
            <span className="flex-1 truncate text-sm text-muted">
              Ketik &quot;gaskeun&quot; buat mulai...
            </span>
            <Link
              href="/signup"
              aria-label="Mulai pakai Yapping"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 text-xs font-semibold text-accent-ink transition-[filter] hover:brightness-110"
            >
              Gaskeun
              <SendIcon width={13} height={13} />
            </Link>
          </div>
          <p className="mt-1.5 px-1 font-mono text-xs text-muted">
            gratis · no kartu · DM kamu E2EE, no cap
          </p>
        </SlideUp>
      </div>
    </div>
  );
}
