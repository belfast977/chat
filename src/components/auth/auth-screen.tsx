import { Logo } from "@/components/brand/logo";
import { AuthForm } from "@/components/auth/auth-form";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-panel p-10 lg:flex">
        <div
          aria-hidden="true"
          className="animate-drift absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_70%)]"
        />
        <div className="relative">
          <Logo />
        </div>

        <div className="relative">
          <h2 className="max-w-sm font-display text-4xl font-semibold leading-tight tracking-tight">
            Ngobrol dulu, ribet belakangan.
          </h2>
          <div className="mt-8 max-w-sm rounded-2xl border border-line bg-canvas-elev p-4">
            <div className="flex items-start gap-2.5">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2f4858] text-xs font-bold text-white"
                aria-hidden="true"
              >
                A
              </span>
              <div>
                <p className="text-xs font-semibold">
                  ara <span className="ml-1 font-mono text-[11px] text-muted">20:41</span>
                </p>
                <p className="mt-1 rounded-2xl rounded-tl-sm bg-panel-2 px-3 py-2 text-[13px]">
                  yang baru join wajib yapping dulu btw
                </p>
                <div className="mt-1.5 flex gap-1">
                  <span className="rounded-full border border-line bg-canvas px-1.5 py-0.5 text-[11px]">
                    🔥 3
                  </span>
                  <span className="rounded-full border border-line bg-canvas px-1.5 py-0.5 text-[11px]">
                    😭 1
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="relative font-mono text-[11px] uppercase tracking-wider text-muted">
          yapping · chat realtime buat circle kamu
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <AuthForm mode={mode} />
        </div>
      </main>
    </div>
  );
}
