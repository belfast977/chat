# Yapping

Chat realtime buat DM dan grup: ringan, playful, dan privat.

> Status: v0.1. Auth lengkap (email/username, Google/GitHub, konfirmasi email) dan chat realtime di room publik `#umum` udah jalan di atas Supabase. DM, grup, dan fitur lanjutan masih di roadmap.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Supabase: auth, Postgres, storage, realtime (jalan lokal lewat Docker)

## Jalanin

```bash
npm install
npx supabase start   # butuh Docker, sekali per sesi
npm run dev
```

Buka http://localhost:3000.

Kalau `.env.local` belum ada, ambil kuncinya dari `npx supabase status -o env` lalu isi seperti di `.env.example`. GIF opsional: isi `NEXT_PUBLIC_GIPHY_API_KEY` buat nyalain pencarian GIF.

Script lain: `npm run build`, `npm start`, `npm run lint`.

## Halaman

| Route | Isi |
| --- | --- |
| `/` | Landing page dengan konsep ruang chat |
| `/app` | Live chat kalau login; demo lokal kalau belum login |
| `/login`, `/signup` | Auth email/username + password, atau Google/GitHub |
| `/onboarding` | Lengkapi username + nama tampilan setelah login OAuth |
| `/auth/callback` | Handler link konfirmasi email dan OAuth |
| `/reset-password` | Ganti password dari link email |
| `/join/[kode]` | Join room lewat invite link |

## Yang udah jalan

- Akun email/password dengan konfirmasi email, login pakai email atau username
- Login OAuth Google dan GitHub (butuh client ID/secret di konfigurasi Supabase)
- Profil otomatis saat signup: username unik, nama tampilan boleh sama
- Rate limit percobaan login, sisa waktu tunggu tampil di alert
- Chat realtime di room publik `#umum` (auto-join), riwayat dari database
- DM lewat pencarian username, grup privat/publik, invite link, kelola member (admin, kick, keluar)
- Pengaturan grup: batas member, slow mode, mode pengumuman, dan acc join buat room publik
- Kirim pesan, reaksi, reply, edit, hapus, pencarian, lampir file ke storage
- Unread badge, mark-as-read, typing indicator, read receipt
- Voice note (rekam lewat mic browser)
- @mention dengan autocomplete dan highlight
- Mute per room, block user, rate limit anti-spam
- Notifikasi browser
- Reset password lewat email
- Indikator online via Supabase Presence
- Mode demo tanpa login: data mock + `localStorage`
- Dark dan light mode

## Struktur

```
src/
  app/            route: landing, app, login, signup, api/messages
  components/
    brand/        logo
    chat/         chat shell (demo), live chat, onboarding
    auth/         form dan layout auth
    ui/           ikon dan theme toggle
  lib/
    chat-data.ts     tipe + data mock
    chat-queries.ts  query server ke Supabase
    local-persist.ts penyimpanan localStorage (mode demo)
    supabase/        client browser dan server
  proxy.ts        refresh sesi Supabase
supabase/
  config.jsonc    konfigurasi stack lokal
  migrations/     schema, RLS, storage, realtime
```

## Roadmap

Lihat [ROADMAP.md](ROADMAP.md).
