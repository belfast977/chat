import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

// Halaman auth boleh blocking: butuh searchParams buat pesan error link.
export const instant = false;

export const metadata: Metadata = {
  title: "Masuk ke Yapping",
  description: "Masuk ke akun Yapping kamu.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const notice =
    error === "link"
      ? "Link-nya udah kedaluwarsa atau nggak valid. Coba minta lagi."
      : error === "sesi"
        ? "Sesi habis. Masuk ulang ya."
        : null;

  return <AuthScreen mode="login" initialNotice={notice} />;
}
