-- User login perlu bisa baca/ubah profilnya sendiri; RLS tetap membatasi ke baris miliknya
grant select, insert, update on public.profiles to authenticated;
