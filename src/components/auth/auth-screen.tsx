import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/brand/logo";
import { SlideUp, Stagger } from "@/components/motion/motion";
import { HashIcon, SendIcon } from "@/components/ui/icons";

type Bubble = {
  name: string;
  color: string;
  time: string;
  text: string;
  mine?: boolean;
};

const CONVERSATIONS: Record<"login" | "signup", Bubble[]> = {
  login: [
    {
      name: "ara",
      color: "#2f4858",
      time: "20:41",
      text: "akhirnya online lagi, di tungguin di #umum",
    },
    {
      name: "bimo",
      color: "#5a3b6b",
      time: "20:42",
      text: "pada nganggur nih, mending lanjutin obrolan kemarin",
    },
    {
      name: "kamu",
      color: "#e14e1d",
      time: "20:43",
      text: "aku balik, siap yapping",
      mine: true,
    },
  ],
  signup: [
    {
      name: "ara",
      color: "#2f4858",
      time: "20:41",
      text: "yang baru join wajib yapping dulu btw",
    },
    {
      name: "naya",
      color: "#4b5d3a",
      time: "20:41",
      text: "santuy, masuk aja dulu",
    },
    {
      name: "bimo",
      color: "#5a3b6b",
      time: "20:42",
      text: "username unik ya, nama tampilan boleh kembar",
    },
  ],
};

const MEMBERS = [
  { name: "ara", color: "#2f4858" },
  { name: "bimo", color: "#5a3b6b" },
  { name: "naya", color: "#4b5d3a" },
];

function Avatar({
  name,
  color,
  size = 28,
}: {
  name: string;
  color: string;
  size?: number;
}) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
      style={{
        backgroundColor: color,
        width: size,
        height: size,
        fontSize: size * 0.4,
      }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function ChatPreview({ mode }: { mode: "login" | "signup" }) {
  const bubbles = CONVERSATIONS[mode];
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-line bg-canvas shadow-[0_30px_80px_-45px_rgba(0,0,0,0.65)]"
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <HashIcon width={14} height={14} className="text-muted" />
        <span className="text-sm font-semibold">umum</span>
        <span className="rounded-full bg-panel-2 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
          live
        </span>
        <div className="ml-auto flex -space-x-1.5">
          {MEMBERS.map((m) => (
            <span key={m.name} className="rounded-full ring-2 ring-canvas">
              <Avatar name={m.name} color={m.color} size={22} />
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3.5 p-4">
        <Stagger gap={0.09} delay={0.15}>
          {bubbles.map((b) => (
            <div
              key={`${b.name}-${b.time}`}
              className={`flex items-start gap-2.5 ${b.mine ? "flex-row-reverse" : ""}`}
            >
              <Avatar name={b.name} color={b.color} />
              <div
                className={`flex max-w-[80%] flex-col gap-1 ${b.mine ? "items-end" : ""}`}
              >
                <div className="flex items-baseline gap-1.5 text-[11px] text-muted">
                  <span className="font-semibold text-ink">{b.name}</span>
                  <span className="font-mono">{b.time}</span>
                </div>
                <p
                  className={`rounded-2xl px-3 py-2 text-[13px] leading-relaxed text-pretty ${
                    b.mine
                      ? "rounded-tr-sm bg-accent text-accent-ink"
                      : "rounded-tl-sm bg-panel-2"
                  }`}
                >
                  {b.text}
                </p>
              </div>
            </div>
          ))}
        </Stagger>

        <div className="flex items-center gap-2 pl-10 text-[11px] text-muted">
          <span>sasa lagi ngetik</span>
          <span className="flex items-end gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="typing-dot h-1 w-1 rounded-full bg-muted"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </span>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <div className="flex h-9 items-center gap-2 rounded-xl border border-line bg-canvas-elev px-3 text-xs text-muted">
          tulis pesan...
          <SendIcon width={13} height={13} className="ml-auto" />
        </div>
      </div>
    </div>
  );
}

export function AuthScreen({
  mode,
  initialNotice,
}: {
  mode: "login" | "signup";
  initialNotice?: string | null;
}) {
  const isSignup = mode === "signup";

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.08fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-panel p-10 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          aria-hidden="true"
          className="animate-drift absolute -left-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_70%)]"
        />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <ChatPreview mode={mode} />
          <h2 className="mt-10 max-w-sm font-display text-4xl font-semibold leading-[1.05] tracking-tight">
            {isSignup
              ? "Ngobrol dulu, ribet belakangan."
              : "Balik ke circle, lanjutin obrolan."}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {isSignup
              ? "Satu akun buat DM, grup, dan room publik. Username kamu yang unik, nama tampilan bebas."
              : "DM, grup, atau room publik. Semua obrolan kamu nunggu di tempat yang sama."}
          </p>
        </div>

        <p className="relative font-mono text-[11px] uppercase tracking-wider text-muted">
          yapping · chat realtime buat circle kamu
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <SlideUp className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <AuthForm mode={mode} initialNotice={initialNotice} />
        </SlideUp>
      </main>
    </div>
  );
}
