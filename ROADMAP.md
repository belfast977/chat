# Roadmap Yapping

Chat realtime buat DM dan grup. Ringan kayak ngobrol, rapi kayak Discord, privat dengan E2EE.

## v0.1 - sekarang

- [x] Landing page dengan konsep ruang chat
- [x] Ruang chat UI: room, DM, member, composer
- [x] Supabase lokal + schema, RLS, storage, realtime
- [x] Auth email + password, profil otomatis saat signup
- [x] Chat realtime di room publik `#umum` dengan riwayat dari database
- [x] Kirim pesan, reaksi, reply, pencarian, lampir file
- [x] Presence online
- [x] Mode demo tanpa login (mock + `localStorage`)
- [x] Onboarding nama + avatar di mode demo
- [x] Dark dan light mode

## V1 - berikutnya

- [x] DM dan grup privat (bikin room, invite link, kelola member)
- [x] Unread badge dan mark-as-read
- [x] Typing indicator
- [x] Edit dan hapus pesan
- [x] Rate limit anti-spam
- [x] @mention (autocomplete + highlight) dan notifikasi
- [x] Voice note (rekam dan kirim)
- [x] Emoji picker
- [x] GIF via Giphy (aktif kalau `NEXT_PUBLIC_GIPHY_API_KEY` diisi)
- [x] Mute per room dan block user
- [x] Notifikasi browser
- [x] Reset password lewat email
- [x] Read receipt tampil di bubble pesan

## V2 - backlog

### Komunikasi
- [ ] Panggilan suara dan video (WebRTC)
- [ ] Threads, balasan berantai
- [ ] Pesan hilang otomatis (disappearing messages)
- [ ] Forward & share pesan antar room
- [ ] Terjemahan pesan otomatis
- [ ] AI assistant: ringkas percakapan, saran balasan, translate

### Pengalaman
- [ ] Command palette + keyboard shortcuts
- [ ] Tema aksen, wallpaper chat, ukuran font
- [ ] Stiker custom
- [ ] Draft pesan per room
- [ ] Link preview rich
- [ ] PWA installable + offline mode

### Grup & moderasi
- [ ] Bot dan webhook
- [ ] Polling / voting
- [ ] Slow mode
- [ ] Announcement channel (read-only)
- [ ] Moderasi: warning, timeout, ban

### Data & privasi
- [ ] Export chat + backup lokal
- [ ] End-to-end encryption untuk DM

### Sosial
- [ ] Presence custom + auto-away
- [ ] Story/status 24 jam atau profil publik
