-- Yapping V1: profiles, conversations, messages, moderation basics

create extension if not exists "pgcrypto";

-- Profil publik per user auth
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 24),
  avatar_color text not null default '#a83a14',
  created_at timestamptz not null default now()
);

create type public.conversation_kind as enum ('dm', 'group', 'public');

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind public.conversation_kind not null default 'group',
  name text,
  topic text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index conversations_public_name_idx
  on public.conversations (name)
  where kind = 'public';

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  last_read_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text,
  attachment_path text,
  attachment_kind text check (attachment_kind in ('image', 'file', 'voice')),
  attachment_meta jsonb,
  reply_to uuid references public.messages (id) on delete set null,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz,
  constraint messages_content check (body is not null or attachment_path is not null)
);

create index messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

create table public.reactions (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create table public.pins (
  message_id uuid primary key references public.messages (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  pinned_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.invites (
  code text primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  expires_at timestamptz,
  max_uses int,
  uses int not null default 0,
  created_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

-- Profile otomatis dibuat pas user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uname text;
begin
  uname := coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), 'user-' || substr(new.id::text, 1, 8));
  if exists (select 1 from public.profiles where username = uname) then
    uname := uname || '-' || substr(new.id::text, 1, 4);
  end if;

  insert into public.profiles (id, username, avatar_color)
  values (
    new.id,
    uname,
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_color', ''), '#a83a14')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper keanggotaan
create or replace function public.is_member(conv uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = conv and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_admin(conv uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = conv and m.user_id = auth.uid() and m.role = 'admin'
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.reactions enable row level security;
alter table public.pins enable row level security;
alter table public.invites enable row level security;
alter table public.blocks enable row level security;

create policy "profiles read" on public.profiles
  for select to authenticated using (true);
create policy "profiles update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "conversations read member or public" on public.conversations
  for select to authenticated using (kind = 'public' or public.is_member(id));
create policy "conversations insert own" on public.conversations
  for insert to authenticated with check (created_by = auth.uid());
create policy "conversations update admin" on public.conversations
  for update to authenticated using (public.is_admin(id));
create policy "conversations delete creator" on public.conversations
  for delete to authenticated using (created_by = auth.uid());

create policy "members read" on public.conversation_members
  for select to authenticated using (
    public.is_member(conversation_id)
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.kind = 'public'
    )
  );
create policy "members join" on public.conversation_members
  for insert to authenticated with check (
    user_id = auth.uid()
    and (
      public.is_admin(conversation_id)
      or exists (
        select 1 from public.conversations c
        where c.id = conversation_id
          and (c.kind = 'public' or c.created_by = auth.uid())
      )
    )
  );
create policy "members update" on public.conversation_members
  for update to authenticated using (user_id = auth.uid() or public.is_admin(conversation_id));
create policy "members leave" on public.conversation_members
  for delete to authenticated using (user_id = auth.uid() or public.is_admin(conversation_id));

create policy "messages read" on public.messages
  for select to authenticated using (public.is_member(conversation_id));
create policy "messages send" on public.messages
  for insert to authenticated with check (
    sender_id = auth.uid() and public.is_member(conversation_id)
  );
create policy "messages edit own" on public.messages
  for update to authenticated using (sender_id = auth.uid()) with check (sender_id = auth.uid());
create policy "messages delete own or admin" on public.messages
  for delete to authenticated using (sender_id = auth.uid() or public.is_admin(conversation_id));

create policy "reactions read" on public.reactions
  for select to authenticated using (
    exists (
      select 1 from public.messages m
      where m.id = message_id and public.is_member(m.conversation_id)
    )
  );
create policy "reactions add" on public.reactions
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.messages m
      where m.id = message_id and public.is_member(m.conversation_id)
    )
  );
create policy "reactions remove own" on public.reactions
  for delete to authenticated using (user_id = auth.uid());

create policy "pins read" on public.pins
  for select to authenticated using (public.is_member(conversation_id));
create policy "pins add" on public.pins
  for insert to authenticated with check (
    pinned_by = auth.uid() and public.is_member(conversation_id)
  );
create policy "pins remove" on public.pins
  for delete to authenticated using (public.is_member(conversation_id));

create policy "invites read admin" on public.invites
  for select to authenticated using (public.is_admin(conversation_id));
create policy "invites create admin" on public.invites
  for insert to authenticated with check (
    created_by = auth.uid() and public.is_admin(conversation_id)
  );
create policy "invites delete admin" on public.invites
  for delete to authenticated using (public.is_admin(conversation_id));

create policy "blocks own" on public.blocks
  for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- Realtime
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.reactions;
alter publication supabase_realtime add table public.conversation_members;
alter publication supabase_realtime add table public.conversations;

-- Storage lampiran
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

create policy "attachments read" on storage.objects
  for select to authenticated using (bucket_id = 'attachments');
create policy "attachments upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'attachments' and owner = auth.uid());
create policy "attachments delete own" on storage.objects
  for delete to authenticated using (bucket_id = 'attachments' and owner = auth.uid());

-- Room publik awal
insert into public.conversations (kind, name, topic)
values ('public', 'umum', 'ngobrol bebas, jangan baper')
on conflict do nothing;
