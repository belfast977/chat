import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatShell, ShellSkeleton } from "@/components/chat/chat-shell";
import { LiveChat } from "@/components/chat/live-chat";
import { loadLiveData } from "@/lib/chat-queries";

export const metadata: Metadata = {
  title: "Yapping — ruang chat",
  description: "DM dan grup realtime di Yapping.",
};

async function LiveOrDemo({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const room = (await searchParams).room;
  const initialRoomId = typeof room === "string" ? room : undefined;

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const live = configured ? await loadLiveData() : null;

  if (live) {
    return (
      <LiveChat
        key={live.rooms.map((r) => r.id).join(":")}
        live={live}
        initialRoomId={initialRoomId}
      />
    );
  }

  return <ChatShell />;
}

export default function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <LiveOrDemo searchParams={searchParams} />
    </Suspense>
  );
}
