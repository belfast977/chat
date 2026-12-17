import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

export const metadata = {
  title: "Yapping — lagi offline",
  description: "Koneksi internet lagi putus. Coba lagi sebentar.",
};

export default function OfflinePage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: 24,
        textAlign: "center",
        background: "#0b0c11",
        color: "#f3f4f8",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <LogoMark className="h-12 w-12" />
      <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>
        Lagi offline nih
      </h1>
      <p style={{ maxWidth: 320, margin: 0, fontSize: 14, color: "#9aa1b4", lineHeight: 1.6 }}>
        Koneksi internet kamu putus. Halaman terakhir tetap aman, coba sambung
        lagi terus buka ulang.
      </p>
      <Link
        href="/"
        style={{
          marginTop: 6,
          borderRadius: 999,
          background: "#ff6b3d",
          color: "#1c0b04",
          padding: "10px 18px",
          fontSize: 13,
          fontWeight: 700,
          textDecoration: "none",
        }}
      >
        Coba buka Yapping
      </Link>
    </main>
  );
}
