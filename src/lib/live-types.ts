import type { Member, Message, Room } from "@/lib/chat-data";
import type { Profile } from "@/lib/local-persist";

export type Role = "admin" | "member";

export type LiveData = {
  userId: string;
  profile: Profile;
  onboarded: boolean;
  rooms: Room[];
  myRoles: Record<string, Role>;
  messagesByRoom: Record<string, Message[]>;
  membersByRoom: Record<string, Member[]>;
  readAtByRoom: Record<string, string>;
  blockedIds: string[];
  joinRequestsByRoom: Record<string, Member[]>;
};
