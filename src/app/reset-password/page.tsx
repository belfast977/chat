import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { ResetForm } from "@/components/auth/reset-form";

export const metadata: Metadata = {
  title: "Reset password — Yapping",
  description: "Ganti password akun Yapping kamu.",
};

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <Logo />
        </div>
        <ResetForm />
      </div>
    </div>
  );
}
