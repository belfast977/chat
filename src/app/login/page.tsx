import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Masuk ke Yapping",
  description: "Masuk ke akun Yapping kamu.",
};

export default function LoginPage() {
  return <AuthScreen mode="login" />;
}
