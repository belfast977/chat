import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChatShell, ShellSkeleton } from "@/components/chat/chat-shell";
import { LiveChat } from "@/components/chat/live-chat";
import { loadLiveData } from "@/lib/chat-queries";

export const metadata: Metadata = {
  title: "Yapping — ruang chat",
  description: "DM dan grup realtime di Yapping.",
};

// Halaman chat butuh sesi/cookie dan data realtime, jadi boleh blocking.
export const instant = false;

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const room = (await searchParams).room;
  const initialRoomId = typeof room === "string" ? room : undefined;

  // Supabase baca jam saat render; tunggu request dulu biar nggak masuk prerender.
  await io();

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const live = configured ? await loadLiveData() : null;

  if (live && !live.onboarded) {
    redirect("/onboarding");
  }

  return (
    <Suspense fallback={<ShellSkeleton />}>
      {live ? (
        <LiveChat
          key={live.rooms.map((r) => r.id).join(":")}
          live={live}
          initialRoomId={initialRoomId}
        />
      ) : (
        <ChatShell />
      )}
    </Suspense>
  );
}
