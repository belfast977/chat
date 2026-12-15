import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { ProfileSetup } from "@/components/auth/profile-setup";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Lengkapi profil",
  description: "Pilih username dan nama tampilan kamu.",
};

// Halaman ini baca sesi dari cookie, jadi boleh blocking.
export const instant = false;

export default async function OnboardingPage() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, avatar_color, avatar_url, onboarded")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.onboarded) redirect("/app");

  return (
    <ProfileSetup
      userId={user.id}
      initial={{
        username: profile.username as string,
        displayName: profile.display_name as string,
        color: profile.avatar_color as string,
        avatarUrl: profile.avatar_url as string | null,
      }}
    />
  );
}
