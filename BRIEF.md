# Brief Yapping

Hasil wawancara, 17 Desember 2026.

## 1. Job & audiens

Chat realtime buat circle teman dan komunitas kecil. Semua segmen tetap dilayani, dengan **mobile-first** sebagai prioritas layout.

## 2. Outcome

- UI/UX yang lebih hidup dan playful.
- Kode yang lebih gampang dirawat.
- Database yang aman dan siap skala.

## 3. Arah visual

Pertahankan dunia visual sekarang (ember di atas midnight, mono micro-label, pill, hairline) lalu **pertajam** - bukan rombak. Animasi naik jadi lebih ekspresif, tetap dengan reduced-motion fallback dan One Ember Rule.

## 4. Scope

### UI/UX (bertahap, semua area)

- Composer & aksi pesan
- Navigasi room/DM
- Mobile sheet & bottom nav
- Auth & onboarding
- Pengaturan profil/tema
- Pencarian

### Fitur

- **Buang**: GIF (Giphy), notifikasi browser.
- **Tambah**: E2EE DM + disappearing messages, link preview + threads, export chat.
- **Tahan dulu**: panggilan audio/video, AI assistant, bot.

### Kode

- Pecah monolith `live-chat.tsx` (2.239 baris).
- Optimasi render chat.
- Rapihin tipe & validasi.
- Mulai test + CI.

### Database

- RLS & keamanan
- Index & performa query
- Storage cleanup
- Skala realtime
- Migrasi & seed rapi

### Dependensi baru

- zod (validasi)
- @tanstack/react-query (server state)
- date-fns (format tanggal)
- vitest + testing-library (test)

## 5. Batasan

- Tetap Next.js 16 + Supabase.
- Dependency baru cuma kalau jelas perlu.
- Identitas visual dipertahankan.

## Urutan eksekusi yang disarankan

1. Fondasi: pecah monolith + test.
2. UI/UX mobile-first.
3. Fitur baru, mulai dari E2EE DM.
