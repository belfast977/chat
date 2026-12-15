import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { ArrowRightIcon, LockIcon } from "@/components/ui/icons";
import { createClient } from "@/lib/supabase/server";

// Butuh sesi/cookie buat ngecek invite, jadi boleh blocking.
export const instant = false;

async function JoinInner({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.rpc("join_invite", { p_code: code });

  if (error) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center">
        <Logo />
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          <LockIcon width={20} height={20} />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold">
            Invite nggak bisa dipakai
          </h1>
          <p className="mt-1 max-w-sm text-sm text-muted">{error.message}</p>
        </div>
        <Link
          href="/app"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink"
        >
          Balik ke Yapping
          <ArrowRightIcon width={14} height={14} />
        </Link>
      </div>
    );
  }

  redirect("/app");
}

export default function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Ngecek invite...
          </p>
        </div>
      }
    >
      <JoinInner params={params} />
    </Suspense>
  );
}
