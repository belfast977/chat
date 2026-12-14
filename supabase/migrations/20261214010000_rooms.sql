-- Room privat: bikin grup/DM dan redeem invite

create or replace function public.create_conversation(
  p_kind public.conversation_kind,
  p_name text,
  p_topic text,
  p_member_ids uuid[] default '{}'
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

  -- DM yang sama jangan dobel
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

  insert into conversations (kind, name, topic, created_by)
  values (p_kind, nullif(p_name, ''), nullif(p_topic, ''), v_uid)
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

revoke execute on function public.create_conversation(public.conversation_kind, text, text, uuid[]) from anon;
grant execute on function public.create_conversation(public.conversation_kind, text, text, uuid[]) to authenticated;

create or replace function public.join_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite invites;
begin
  if auth.uid() is null then
    raise exception 'unauthorized';
  end if;

  select * into v_invite from invites where code = p_code for update;
  if not found then
    raise exception 'invite tidak ditemukan';
  end if;
  if v_invite.expires_at is not null and v_invite.expires_at < now() then
    raise exception 'invite kadaluarsa';
  end if;
  if exists (
    select 1 from conversation_members
    where conversation_id = v_invite.conversation_id and user_id = auth.uid()
  ) then
    return v_invite.conversation_id;
  end if;
  if v_invite.max_uses is not null and v_invite.uses >= v_invite.max_uses then
    raise exception 'invite udah penuh';
  end if;

  insert into conversation_members (conversation_id, user_id)
  values (v_invite.conversation_id, auth.uid())
  on conflict do nothing;

  update invites set uses = uses + 1 where code = p_code;
  return v_invite.conversation_id;
end;
$$;

revoke execute on function public.join_invite(text) from anon;
grant execute on function public.join_invite(text) to authenticated;
