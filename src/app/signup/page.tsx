import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

// Halaman auth boleh blocking: butuh searchParams buat pesan error link.
export const instant = false;

export const metadata: Metadata = {
  title: "Daftar ke Yapping",
  description: "Bikin akun Yapping gratis.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const notice =
    error === "link"
      ? "Link-nya udah kedaluwarsa atau nggak valid. Coba minta lagi."
      : null;

  return <AuthScreen mode="signup" initialNotice={notice} />;
}
