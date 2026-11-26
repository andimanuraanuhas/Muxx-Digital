-- Run this in Supabase SQL Editor to tighten the chat RLS policies
-- so they are RESTRICTIVE rather than permissive.
drop policy if exists "No direct client chat writes"   on public.app_records;
drop policy if exists "No direct client chat updates"  on public.app_records;
drop policy if exists "No direct client chat deletes"  on public.app_records;

create policy "No direct client chat writes"
  on public.app_records as restrictive for insert to authenticated
  with check (collection_name not in ('clientChats', 'clientChatMessages'));

create policy "No direct client chat updates"
  on public.app_records as restrictive for update to authenticated
  using (collection_name not in ('clientChats', 'clientChatMessages'));

create policy "No direct client chat deletes"
  on public.app_records as restrictive for delete to authenticated
  using (collection_name not in ('clientChats', 'clientChatMessages'));
