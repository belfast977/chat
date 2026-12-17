import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Geist_Mono } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const sans = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yapping — ngobrol rame tanpa ribet",
  description:
    "Chat realtime buat DM dan grup: ringan, playful, dan privat dengan end-to-end encryption.",
  applicationName: "Yapping",
  appleWebApp: {
    capable: true,
    title: "Yapping",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c11" },
  ],
  viewportFit: "cover",
};

const themeScript = `try{var d=document.documentElement;var t=localStorage.getItem("yapping-theme");if(t==="light")d.classList.add("light");var a=JSON.parse(localStorage.getItem("yapping-appearance-v1")||"null");if(a){if(a.accent&&a.accent!=="orange")d.setAttribute("data-accent",a.accent);if(a.wallpaper&&a.wallpaper!=="none")d.setAttribute("data-wallpaper",a.wallpaper);if(a.font&&a.font!=="md")d.setAttribute("data-font",a.font)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
