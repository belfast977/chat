-- Foto profil: kolom avatar_url + bucket avatars

alter table public.profiles
  add column avatar_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

create policy "avatars read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars upload own" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'avatars' and owner = auth.uid()
  );
create policy "avatars update own" on storage.objects
  for update to authenticated using (
    bucket_id = 'avatars' and owner = auth.uid()
  );
create policy "avatars delete own" on storage.objects
  for delete to authenticated using (
    bucket_id = 'avatars' and owner = auth.uid()
  );
