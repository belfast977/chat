import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yapping — ngobrol rame tanpa ribet",
    short_name: "Yapping",
    description:
      "Chat realtime buat DM dan grup: ringan, playful, dan privat.",
    id: "/",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0b0c11",
    theme_color: "#0b0c11",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Buka chat",
        url: "/app",
        description: "Langsung ke ruang chat",
      },
    ],
  };
}
