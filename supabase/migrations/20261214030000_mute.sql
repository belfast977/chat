-- Mute per room

alter table public.conversation_members
  add column muted boolean not null default false;
