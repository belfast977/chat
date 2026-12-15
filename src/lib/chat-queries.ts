import type { SupabaseClient } from "@supabase/supabase-js";
import type { Member, Message, Room } from "@/lib/chat-data";
import type { LiveData } from "@/lib/live-types";
import type { Profile } from "@/lib/local-persist";
import { createClient } from "@/lib/supabase/server";

type DbProfile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_color: string;
  avatar_url: string | null;
};

type DbConversation = {
  id: string;
  kind: "dm" | "group" | "public";
  name: string | null;
  topic: string | null;
  visibility: "private" | "public";
  max_members: number;
  slow_mode_seconds: number;
  announcement_only: boolean;
};

type DbMemberRow = {
  conversation_id: string;
  user_id: string;
  role: string;
  last_read_at: string;
  profiles: DbProfile | DbProfile[] | null;
};

type DbReaction = { message_id: string; emoji: string; user_id: string };

type DbMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  attachment_path: string | null;
  attachment_kind: "image" | "file" | "voice" | null;
  attachment_meta: Record<string, string> | null;
  reply_to: string | null;
  created_at: string;
  deleted_at: string | null;
};

function first<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function timeOf(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

function mapProfile(row: DbProfile): Profile {
  return {
    name: row.display_name ?? row.username,
    color: row.avatar_color,
    handle: row.username,
    avatar: row.avatar_url ?? undefined,
  };
}

async function getProfiles(
  supabase: SupabaseClient,
  ids: string[],
): Promise<Map<string, DbProfile>> {
  const map = new Map<string, DbProfile>();
  if (ids.length === 0) return map;
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_color, avatar_url")
    .in("id", ids);
  for (const row of (data ?? []) as DbProfile[]) map.set(row.id, row);
  return map;
}

function toMessage(
  row: DbMessage,
  profile: DbProfile | undefined,
  meId: string,
  reactions: Map<string, Map<string, number>>,
  replies: Map<string, { author: string; body: string }>,
  signed: Map<string, string>,
): Message {
  const reactionMap = reactions.get(row.id);
  return {
    id: row.id,
    author: profile?.display_name ?? profile?.username ?? "member",
    color: profile?.avatar_color ?? "#5a3b6b",
    avatar: profile?.avatar_url ?? undefined,
    senderId: row.sender_id,
    mine: row.sender_id === meId,
    time: timeOf(row.created_at),
    createdAt: row.created_at,
    body: row.body ?? undefined,
    reply: row.reply_to ? replies.get(row.reply_to) : undefined,
    attachment: row.attachment_path
      ? row.attachment_kind === "voice"
        ? {
            kind: "voice",
            duration: row.attachment_meta?.duration ?? "0:00",
            src: signed.get(row.attachment_path),
          }
        : {
            kind: "file",
            name: row.attachment_meta?.name ?? "lampiran",
            meta: row.attachment_meta?.meta ?? "file",
          }
      : undefined,
    reactions: reactionMap
      ? [...reactionMap.entries()].map(([emoji, count]) => ({ emoji, count }))
      : undefined,
  };
}

export async function loadRoomMessages(
  supabase: SupabaseClient,
  conversationId: string,
  meId: string,
): Promise<Message[]> {
  const { data: messageData } = await supabase
    .from("messages")
    .select(
      "id, conversation_id, sender_id, body, attachment_path, attachment_kind, attachment_meta, reply_to, created_at, deleted_at",
    )
    .eq("conversation_id", conversationId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = ((messageData ?? []) as DbMessage[]).reverse();
  if (rows.length === 0) return [];

  const senderIds = [...new Set(rows.map((r) => r.sender_id))];
  const messageIds = rows.map((r) => r.id);

  const [{ data: reactionData }, profiles] = await Promise.all([
    supabase
      .from("reactions")
      .select("message_id, emoji, user_id")
      .in("message_id", messageIds),
    getProfiles(supabase, senderIds),
  ]);

  const reactions = new Map<string, Map<string, number>>();
  for (const r of (reactionData ?? []) as DbReaction[]) {
    const perMessage = reactions.get(r.message_id) ?? new Map<string, number>();
    perMessage.set(r.emoji, (perMessage.get(r.emoji) ?? 0) + 1);
    reactions.set(r.message_id, perMessage);
  }

  const replies = await loadReplies(
    supabase,
    rows.map((r) => r.reply_to).filter((id): id is string => Boolean(id)),
  );

  const signed = new Map<string, string>();
  await Promise.all(
    rows
      .filter((r) => r.attachment_kind === "voice" && r.attachment_path)
      .map(async (r) => {
        const { data } = await supabase.storage
          .from("attachments")
          .createSignedUrl(r.attachment_path!, 3600);
        if (data?.signedUrl) signed.set(r.attachment_path!, data.signedUrl);
      }),
  );

  return rows.map((row) =>
    toMessage(row, profiles.get(row.sender_id), meId, reactions, replies, signed),
  );
}

async function loadReplies(
  supabase: SupabaseClient,
  replyIds: string[],
): Promise<Map<string, { author: string; body: string }>> {
  const map = new Map<string, { author: string; body: string }>();
  if (replyIds.length === 0) return map;

  const { data } = await supabase
    .from("messages")
    .select("id, sender_id, body")
    .in("id", replyIds);

  const rows = (data ?? []) as { id: string; sender_id: string; body: string | null }[];
  const profiles = await getProfiles(
    supabase,
    [...new Set(rows.map((r) => r.sender_id))],
  );
  for (const row of rows) {
    map.set(row.id, {
      author: profiles.get(row.sender_id)?.display_name ??
        profiles.get(row.sender_id)?.username ??
        "member",
      body: row.body ?? "lampiran",
    });
  }
  return map;
}

export async function loadLiveData(): Promise<LiveData | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  let { data: profileRow } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_color, avatar_url, onboarded")
    .eq("id", user.id)
    .maybeSingle();

  if (!profileRow) {
    const fallbackName = (user.email ?? "user").split("@")[0].slice(0, 24);
    const fallback = {
      id: user.id,
      username: fallbackName,
      display_name: fallbackName,
      avatar_color: "#a83a14",
      avatar_url: null,
      onboarded: true,
    };
    await supabase.from("profiles").upsert(fallback);
    profileRow = fallback;
  }

  const profile = mapProfile(profileRow as DbProfile);

  // Room publik default: cari atau bikin, lalu join.
  let { data: publicRoom } = await supabase
    .from("conversations")
    .select("id")
    .eq("kind", "public")
    .eq("name", "umum")
    .maybeSingle();

  if (!publicRoom) {
    const { data } = await supabase
      .from("conversations")
      .insert({
        kind: "public",
        name: "umum",
        topic: "ngobrol bebas, jangan baper",
        created_by: user.id,
      })
      .select("id")
      .single();
    publicRoom = data;
  }

  if (publicRoom) {
    await supabase.from("conversation_members").upsert(
      { conversation_id: publicRoom.id, user_id: user.id },
      { onConflict: "conversation_id,user_id", ignoreDuplicates: true },
    );
  }

  const { data: membershipData } = await supabase
    .from("conversation_members")
    .select(
      "conversation_id, role, muted, last_read_at, conversations(id, kind, name, topic, visibility, max_members, slow_mode_seconds, announcement_only)",
    )
    .eq("user_id", user.id);

  const conversations: DbConversation[] = [];
  const myRoles: Record<string, "admin" | "member"> = {};
  const unreadByRoom: Record<string, number> = {};
  const mutedByRoom: Record<string, boolean> = {};

  for (const row of membershipData ?? []) {
    const conv = first(row.conversations as DbConversation | DbConversation[] | null);
    if (!conv) continue;
    conversations.push(conv);
    myRoles[conv.id] = row.role === "admin" ? "admin" : "member";
    mutedByRoom[conv.id] = Boolean(row.muted);
  }

  await Promise.all(
    (membershipData ?? []).map(async (row) => {
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("conversation_id", row.conversation_id)
        .gt("created_at", row.last_read_at)
        .neq("sender_id", user.id);
      unreadByRoom[row.conversation_id] = count ?? 0;
    }),
  );

  if (conversations.length === 0) {
    return {
      userId: user.id,
      profile,
      onboarded: Boolean(profileRow.onboarded),
      rooms: [],
      myRoles: {},
      messagesByRoom: {},
      membersByRoom: {},
      readAtByRoom: {},
      blockedIds: [],
      joinRequestsByRoom: {},
    };
  }

  const conversationIds = conversations.map((c) => c.id);

  const { data: memberData } = await supabase
    .from("conversation_members")
    .select(
      "conversation_id, user_id, role, last_read_at, profiles(id, username, display_name, avatar_color, avatar_url)",
    )
    .in("conversation_id", conversationIds);

  const membersByRoom: Record<string, Member[]> = {};
  const readAtByRoom: Record<string, string> = {};
  const profileIndex = new Map<string, DbProfile>();
  profileIndex.set(profileRow.id, profileRow as DbProfile);

  for (const row of (memberData ?? []) as DbMemberRow[]) {
    const p = first(row.profiles);
    if (!p) continue;
    profileIndex.set(p.id, p);
    const list = membersByRoom[row.conversation_id] ?? [];
    list.push({
      id: p.id,
      name: p.display_name ?? p.username,
      handle: p.username,
      avatar: p.avatar_url ?? undefined,
      color: p.avatar_color,
      status: "offline",
      role: row.role === "admin" ? "admin" : "member",
    });
    membersByRoom[row.conversation_id] = list;

    if (row.user_id !== user.id) {
      const prev = readAtByRoom[row.conversation_id];
      if (!prev || row.last_read_at > prev) {
        readAtByRoom[row.conversation_id] = row.last_read_at;
      }
    }
  }

  const { data: blockData } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", user.id);
  const blockedIds = (blockData ?? []).map((b) => b.blocked_id as string);

  const adminRoomIds = Object.entries(myRoles)
    .filter(([, role]) => role === "admin")
    .map(([id]) => id);
  const joinRequestsByRoom: Record<string, Member[]> = {};
  if (adminRoomIds.length > 0) {
    const { data: requestData } = await supabase
      .from("join_requests")
      .select("conversation_id, user_id, profiles(id, username, display_name, avatar_color, avatar_url)")
      .in("conversation_id", adminRoomIds);
    for (const row of (requestData ?? []) as {
      conversation_id: string;
      user_id: string;
      profiles: DbProfile | DbProfile[] | null;
    }[]) {
      const p = first(row.profiles);
      if (!p) continue;
      (joinRequestsByRoom[row.conversation_id] ??= []).push({
        id: p.id,
        name: p.display_name ?? p.username,
        handle: p.username,
        avatar: p.avatar_url ?? undefined,
        color: p.avatar_color,
        status: "offline",
      });
    }
  }

  const rooms: Room[] = conversations
    .map((conv): Room => {
      const roomMembers = membersByRoom[conv.id] ?? [];
      const other = roomMembers.find((m) => m.id !== user.id);
      const isDm = conv.kind === "dm";
      return {
        id: conv.id,
        name: isDm ? (other?.name ?? "dm") : (conv.name ?? "room"),
        topic: conv.topic ?? "",
        kind: isDm ? "dm" : "channel",
        color: isDm ? other?.color : undefined,
        avatar: isDm ? other?.avatar : undefined,
        status: isDm ? "offline" : undefined,
        unread: unreadByRoom[conv.id] ?? 0,
        muted: mutedByRoom[conv.id] ?? false,
        visibility: conv.visibility,
        maxMembers: conv.max_members,
        slowMode: conv.slow_mode_seconds,
        announcementOnly: conv.announcement_only,
        messages: [],
      };
    })
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "channel" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  const messagesByRoom: Record<string, Message[]> = {};
  await Promise.all(
    conversationIds.map(async (id) => {
      messagesByRoom[id] = await loadRoomMessages(supabase, id, user.id);
    }),
  );

  return {
    userId: user.id,
    profile,
    onboarded: Boolean(profileRow.onboarded),
    rooms,
    myRoles,
    messagesByRoom,
    membersByRoom,
    readAtByRoom,
    blockedIds,
    joinRequestsByRoom,
  };
}
