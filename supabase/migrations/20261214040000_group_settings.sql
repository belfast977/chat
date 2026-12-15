-- Pengaturan grup, join request, dan aturan room

alter table public.conversations
  add column visibility text not null default 'private'
    check (visibility in ('private', 'public')),
  add column max_members int not null default 100
    check (max_members between 2 and 1000),
  add column slow_mode_seconds int not null default 0
    check (slow_mode_seconds between 0 and 3600),
  add column announcement_only boolean not null default false;

update public.conversations set visibility = 'public' where kind = 'public';

drop policy "conversations read member or public" on public.conversations;
create policy "conversations read member or public" on public.conversations
  for select to authenticated using (
    is_member(id) or kind = 'public' or visibility = 'public'
  );

-- Permintaan join buat room publik
create table public.join_requests (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

alter table public.join_requests enable row level security;

create policy "requests read own or admin" on public.join_requests
  for select to authenticated using (user_id = auth.uid() or is_admin(conversation_id));
create policy "requests insert own" on public.join_requests
  for insert to authenticated with check (
    user_id = auth.uid()
    and not is_member(conversation_id)
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.visibility = 'public'
    )
  );
create policy "requests delete own or admin" on public.join_requests
  for delete to authenticated using (user_id = auth.uid() or is_admin(conversation_id));

-- create_conversation dengan pengaturan baru
drop function if exists public.create_conversation(public.conversation_kind, text, text, uuid[]);

create or replace function public.create_conversation(
  p_kind public.conversation_kind,
  p_name text,
  p_topic text,
  p_member_ids uuid[] default '{}',
  p_visibility text default 'private',
  p_max_members int default 100,
  p_slow_mode int default 0,
  p_announcement boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'unauthorized';
  end if;
  if p_kind = 'public' then
    raise exception 'public room dibuat otomatis';
  end if;

  if p_kind = 'dm' and coalesce(array_length(p_member_ids, 1), 0) = 1 then
    select c.id into v_id
    from conversations c
    join conversation_members m1 on m1.conversation_id = c.id and m1.user_id = v_uid
    join conversation_members m2 on m2.conversation_id = c.id and m2.user_id = p_member_ids[1]
    where c.kind = 'dm'
    limit 1;
    if v_id is not null then
      return v_id;
    end if;
  end if;

  insert into conversations (
    kind, name, topic, created_by,
    visibility, max_members, slow_mode_seconds, announcement_only
  )
  values (
    p_kind, nullif(p_name, ''), nullif(p_topic, ''), v_uid,
    case when p_visibility = 'public' then 'public' else 'private' end,
    greatest(2, least(coalesce(p_max_members, 100), 1000)),
    greatest(0, least(coalesce(p_slow_mode, 0), 3600)),
    coalesce(p_announcement, false)
  )
  returning id into v_id;

  insert into conversation_members (conversation_id, user_id, role)
  select v_id, u, 'member'
  from unnest(p_member_ids || v_uid) as u
  on conflict do nothing;

  update conversation_members
  set role = 'admin'
  where conversation_id = v_id and user_id = v_uid;

  return v_id;
end;
$$;

revoke execute on function public.create_conversation(public.conversation_kind, text, text, uuid[], text, int, int, boolean) from anon;
grant execute on function public.create_conversation(public.conversation_kind, text, text, uuid[], text, int, int, boolean) to authenticated;

-- Acc / tolak permintaan join
create or replace function public.approve_join_request(
  p_conv uuid,
  p_user uuid,
  p_approve boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_max int;
  v_count int;
begin
  if not is_admin(p_conv) then
    raise exception 'cuma admin yang bisa acc';
  end if;

  if p_approve then
    select max_members into v_max from conversations where id = p_conv;
    select count(*) into v_count from conversation_members where conversation_id = p_conv;
    if v_count >= v_max then
      raise exception 'room penuh';
    end if;
    insert into conversation_members (conversation_id, user_id)
    values (p_conv, p_user)
    on conflict do nothing;
  end if;

  delete from join_requests where conversation_id = p_conv and user_id = p_user;
end;
$$;

revoke execute on function public.approve_join_request(uuid, uuid, boolean) from anon;
grant execute on function public.approve_join_request(uuid, uuid, boolean) to authenticated;

-- Batas member
create or replace function public.enforce_member_limit()
returns trigger
language plpgsql
as $$
declare
  v_max int;
  v_count int;
begin
  select max_members into v_max from conversations where id = new.conversation_id;
  select count(*) into v_count from conversation_members where conversation_id = new.conversation_id;
  if v_max is not null and v_count >= v_max then
    raise exception 'room penuh, maksimal % member', v_max;
  end if;
  return new;
end;
$$;

create trigger conversation_members_limit
  before insert on public.conversation_members
  for each row execute function public.enforce_member_limit();

-- Announcement dan slow mode
create or replace function public.enforce_message_rules()
returns trigger
language plpgsql
as $$
declare
  v_slow int;
  v_ann boolean;
  v_last timestamptz;
begin
  select slow_mode_seconds, announcement_only
    into v_slow, v_ann
    from conversations where id = new.conversation_id;

  if v_ann and not is_admin(new.conversation_id) then
    raise exception 'room ini cuma buat pengumuman admin';
  end if;

  if v_slow > 0 then
    select created_at into v_last
    from messages
    where conversation_id = new.conversation_id and sender_id = new.sender_id
    order by created_at desc limit 1;
    if v_last is not null and v_last > now() - make_interval(secs => v_slow) then
      raise exception 'slow mode: tunggu % detik lagi', v_slow;
    end if;
  end if;

  return new;
end;
$$;

create trigger messages_rules
  before insert on public.messages
  for each row execute function public.enforce_message_rules();
