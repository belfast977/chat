-- Anti-spam: maksimal 8 pesan per 10 detik per user

create or replace function public.enforce_message_rate()
returns trigger
language plpgsql
as $$
begin
  if (
    select count(*)
    from public.messages
    where sender_id = new.sender_id
      and created_at > now() - interval '10 seconds'
  ) >= 8 then
    raise exception 'santai dulu, kamu kirim pesan terlalu cepat';
  end if;
  return new;
end;
$$;

create trigger messages_rate_limit
  before insert on public.messages
  for each row execute function public.enforce_message_rate();
