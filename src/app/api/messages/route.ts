import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loadRoomMessages } from "@/lib/chat-queries";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const conversationId = new URL(request.url).searchParams.get(
    "conversation_id",
  );
  if (!conversationId) {
    return NextResponse.json(
      { error: "missing conversation_id" },
      { status: 400 },
    );
  }

  const messages = await loadRoomMessages(supabase, conversationId, user.id);
  return NextResponse.json({ messages });
}
