-- Identitas profil: username unik (handle) + nama tampilan yang boleh sama

alter table public.profiles
  add column display_name text,
  add column onboarded boolean not null default true;

update public.profiles set display_name = username where display_name is null;

alter table public.profiles
  alter column display_name set not null,
  add constraint profiles_display_name_check
    check (char_length(display_name) between 2 and 32);

-- Username unik tanpa peduli huruf besar/kecil
create unique index profiles_username_lower_idx
  on public.profiles (lower(username));

-- Cek ketersediaan username dari halaman signup (sebelum login)
create or replace function public.username_available(p_username text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select not exists (
    select 1 from profiles
    where lower(username) = lower(trim(p_username))
  );
$$;

revoke execute on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- Profil otomatis: email signup bawa username sendiri, OAuth pakai data provider
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uname text;
  base text;
  dname text;
  suffix int := 0;
begin
  uname := coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    nullif(new.raw_user_meta_data ->> 'user_name', ''),
    nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'user'
  );
  uname := lower(regexp_replace(uname, '[^a-z0-9_.-]', '', 'g'));
  uname := left(uname, 20);
  if char_length(uname) < 2 then
    uname := 'user';
  end if;

  base := uname;
  while exists (select 1 from public.profiles where lower(username) = lower(uname)) loop
    suffix := suffix + 1;
    uname := left(base, 20) || '-' || suffix;
  end loop;

  dname := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    uname
  );
  dname := left(dname, 32);

  insert into public.profiles (id, username, display_name, avatar_color, onboarded)
  values (
    new.id,
    uname,
    dname,
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_color', ''), '#a83a14'),
    (new.raw_user_meta_data ? 'username')
  );
  return new;
end;
$$;
