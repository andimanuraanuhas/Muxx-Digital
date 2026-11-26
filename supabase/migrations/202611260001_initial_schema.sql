create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.create_profile_for_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, data)
  values (
    new.id,
    coalesce(new.email, ''),
    jsonb_build_object(
      'firstName', coalesce(new.raw_user_meta_data ->> 'firstName', ''),
      'lastName', coalesce(new.raw_user_meta_data ->> 'lastName', ''),
      'name', coalesce(new.raw_user_meta_data ->> 'name', ''),
      'onboardingCompleted', false
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_user();

create table if not exists public.app_records (
  collection_name text not null check (
    collection_name in (
      'projects',
      'packages',
      'pricing_services',
      'brands',
      'reviews',
      'inquiries',
      'clients',
      'tasks',
      'package_orders',
      'releaseAudit',
      'clientChats',
      'clientChatMessages'
    )
  ),
  id text not null default gen_random_uuid()::text,
  owner_id uuid references auth.users (id) on delete set null,
  parent_id text,
  record jsonb not null default '{}'::jsonb check (jsonb_typeof(record) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection_name, id)
);

create index if not exists app_records_collection_created_idx
  on public.app_records (collection_name, created_at desc);
create index if not exists app_records_owner_idx
  on public.app_records (owner_id, collection_name);
create index if not exists app_records_parent_idx
  on public.app_records (parent_id, collection_name, created_at);

insert into public.app_records (collection_name, id, record)
values
  ('packages', 'pkg-1', '{
    "planId":"PACKAGE 01","name":"Basic Package","category":"Teacher Plans",
    "badge":"Starter Choice","price":6500,"currency":"LKR","period":"Monthly Subscription",
    "colorTheme":"blue","accentColor":"#38bdf8","highlight":false,"active":true,
    "features":[{"label":"Post Designs","value":"4 Posts"},{"label":"Tute Cover Pages","value":"2 Covers"},{"label":"High Resolution Formats","value":"PNG & Print PDF"},{"label":"Revision Cycles","value":"2 Included"},{"label":"Direct WhatsApp Support","value":"Yes"}]
  }'::jsonb),
  ('packages', 'pkg-2', '{
    "planId":"PACKAGE 02","name":"Popular Package","category":"Teacher Plans",
    "badge":"Most Popular","price":8500,"currency":"LKR","period":"Monthly Subscription",
    "colorTheme":"purple","accentColor":"#c084fc","highlight":true,"active":true,
    "features":[{"label":"Post Designs","value":"6 Posts"},{"label":"Tute Cover Pages","value":"2 Covers"},{"label":"Story & Status Resizes","value":"Included"},{"label":"High Resolution Formats","value":"PNG & Print PDF"},{"label":"Priority Revision Cycles","value":"3 Included"},{"label":"Dedicated Graphic Designer","value":"Yes"}]
  }'::jsonb),
  ('packages', 'pkg-3', '{
    "planId":"PACKAGE 03","name":"Professional Package","category":"Teacher Plans",
    "badge":"Pro Tier","price":10500,"currency":"LKR","period":"Monthly Subscription",
    "colorTheme":"red","accentColor":"#ef4444","highlight":false,"active":true,
    "features":[{"label":"Post Designs","value":"8 Posts"},{"label":"Tute Cover Pages","value":"3 Covers"},{"label":"Social Media Banner / Header","value":"1 Included"},{"label":"Story & Status Resizes","value":"Included"},{"label":"Fast 24-48h Delivery","value":"Guaranteed"},{"label":"Unlimited Revisions","value":"Included"}]
  }'::jsonb),
  ('pricing_services', 'srv-instagram-reel', '{"name":"Instagram Reel","category":"Video","price":3000,"currency":"LKR","deliveryTime":"48 Hours","description":"45 sec video reel for Instagram.","icon":"Video","popular":true,"active":true}'::jsonb),
  ('pricing_services', 'srv-instagram-post', '{"name":"Instagram Post","category":"Flyers","price":1500,"currency":"LKR","deliveryTime":"24 Hours","description":"Custom Instagram post design.","icon":"Palette","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-instagram-carousel', '{"name":"Instagram Carousel","category":"Flyers","price":2500,"currency":"LKR","deliveryTime":"48 Hours","description":"Multi-slide Instagram carousel design.","icon":"Layout","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-logo', '{"name":"Logo Design","category":"Logo & Branding","price":5000,"currency":"LKR","deliveryTime":"3-5 Days","description":"Custom logo design with final production-ready files.","icon":"Sparkles","popular":true,"active":true}'::jsonb),
  ('pricing_services', 'srv-brand-kit', '{"name":"Brand Kit","category":"Logo & Branding","price":15000,"currency":"LKR","deliveryTime":"5-7 Days","description":"Logo, colours, fonts and a complete style guide.","icon":"Layers","popular":true,"active":true}'::jsonb),
  ('pricing_services', 'srv-packaging', '{"name":"Packaging Design","category":"Logo & Branding","price":2000,"currency":"LKR","deliveryTime":"2-3 Days","description":"Custom product packaging design.","icon":"Package","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-event-highlight', '{"name":"Event Highlight Video","category":"Video","price":5000,"currency":"LKR","deliveryTime":"3-5 Days","description":"Edited event highlight video.","icon":"Film","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-social-post', '{"name":"Social Media Post Design","category":"Flyers","price":1500,"currency":"LKR","deliveryTime":"24 Hours","description":"Custom social media post design for digital or print use.","icon":"Palette","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-thumbnail', '{"name":"Thumbnail Design","category":"Flyers","price":1000,"currency":"LKR","deliveryTime":"24 Hours","description":"High-impact video thumbnail design.","icon":"Image","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-tiktok-video', '{"name":"TikTok Video","category":"Video","price":3000,"currency":"LKR","deliveryTime":"48 Hours","description":"45 sec short-form TikTok video.","icon":"Video","popular":true,"active":true}'::jsonb),
  ('pricing_services', 'srv-facebook-post', '{"name":"Facebook Post","category":"Flyers","price":1500,"currency":"LKR","deliveryTime":"24 Hours","description":"Custom Facebook post design.","icon":"Palette","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-facebook-reel', '{"name":"Facebook Reel","category":"Video","price":3000,"currency":"LKR","deliveryTime":"48 Hours","description":"45 sec video reel for Facebook.","icon":"Video","popular":false,"active":true}'::jsonb),
  ('pricing_services', 'srv-website', '{"name":"Website Design","category":"Digital","price":30000,"currency":"LKR","deliveryTime":"7-14 Days","description":"Custom responsive website design.","icon":"Globe","popular":true,"active":true}'::jsonb)
on conflict (collection_name, id) do nothing;

alter table public.profiles enable row level security;
alter table public.app_records enable row level security;

drop policy if exists "Profiles can be read by owner or admin" on public.profiles;
create policy "Profiles can be read by owner or admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Customers can update their profile data" on public.profiles;
create policy "Customers can update their profile data"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and role = 'customer')
  with check (id = (select auth.uid()) and role = 'customer');

grant select on public.profiles to authenticated;
grant update (data, updated_at) on public.profiles to authenticated;
grant select, insert, update, delete on public.app_records to anon, authenticated;

drop policy if exists "Public can read published content" on public.app_records;
create policy "Public can read published content"
  on public.app_records for select to anon, authenticated
  using (
    (collection_name in ('projects', 'packages', 'pricing_services', 'brands')
      and not (record ? 'active' and record ->> 'active' = 'false'))
    or (collection_name = 'reviews' and record ->> 'approved' = 'true')
  );

drop policy if exists "Admins can manage records" on public.app_records;
create policy "Admins can manage records"
  on public.app_records for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Visitors can submit inquiries" on public.app_records;
create policy "Visitors can submit inquiries"
  on public.app_records for insert to anon, authenticated
  with check (
    collection_name = 'inquiries'
    and jsonb_typeof(record) = 'object'
    and length(coalesce(record ->> 'name', '')) between 1 and 120
    and length(coalesce(record ->> 'email', '')) <= 254
    and length(coalesce(record ->> 'message', '')) between 1 and 5000
  );

drop policy if exists "Visitors can submit unapproved reviews" on public.app_records;
create policy "Visitors can submit unapproved reviews"
  on public.app_records for insert to anon, authenticated
  with check (
    collection_name = 'reviews'
    and record ->> 'approved' = 'false'
    and length(coalesce(record ->> 'review', '')) between 1 and 2000
  );

drop policy if exists "Customers and admins can read orders" on public.app_records;
create policy "Customers and admins can read orders"
  on public.app_records for select to authenticated
  using (
    collection_name = 'package_orders'
    and (owner_id = (select auth.uid()) or (select public.is_admin()))
  );

create or replace function public.submit_package_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  is_email_verified boolean;
  line_item jsonb;
  catalog_price numeric;
  calculated_total numeric := 0;
  amount numeric;
  order_id text := gen_random_uuid()::text;
  saved_order jsonb;
begin
  if current_user_id is null then
    raise exception 'Sign in before placing an order.' using errcode = '28000';
  end if;

  select email_confirmed_at is not null into is_email_verified
  from auth.users
  where id = current_user_id;
  if not coalesce(is_email_verified, false) then
    raise exception 'Verify your email before placing an order.' using errcode = '42501';
  end if;

  if p_order ->> 'userId' <> current_user_id::text
    or jsonb_typeof(p_order -> 'items') <> 'array'
    or jsonb_array_length(p_order -> 'items') < 1
    or jsonb_array_length(p_order -> 'items') > 10 then
    raise exception 'The order details are invalid.' using errcode = '22023';
  end if;

  amount := (p_order ->> 'amount')::numeric;
  for line_item in select value from jsonb_array_elements(p_order -> 'items')
  loop
    if coalesce(line_item ->> 'id', '') = ''
      or (line_item ->> 'quantity')::integer < 1
      or (line_item ->> 'quantity')::integer > 20 then
      raise exception 'An order item is invalid.' using errcode = '22023';
    end if;

    select (record ->> 'price')::numeric into catalog_price
    from public.app_records
    where collection_name in ('packages', 'pricing_services')
      and id = line_item ->> 'id'
      and coalesce(record ->> 'active', 'true') <> 'false';
    if not found or catalog_price <> (line_item ->> 'price')::numeric then
      raise exception 'An item price has changed. Refresh the page and try again.' using errcode = '22023';
    end if;
    calculated_total := calculated_total + catalog_price * (line_item ->> 'quantity')::integer;
  end loop;

  if amount < 2
    or amount <> calculated_total
    or (p_order ->> 'advanceAmount')::numeric <> ceil(amount / 2)
    or (p_order ->> 'balanceAmount')::numeric <> amount - ceil(amount / 2)
    or p_order ->> 'slipUrl' not like 'payment-slips/' || current_user_id::text || '/%'
    or p_order ->> 'advancePaymentStatus' <> 'Pending Verification'
    or p_order ->> 'balancePaymentStatus' <> 'Not Due'
    or p_order ->> 'status' <> 'Pending Verification'
    or p_order ->> 'previewApproved' <> 'false' then
    raise exception 'The order total or payment details are invalid.' using errcode = '22023';
  end if;

  saved_order := p_order || jsonb_build_object(
    'userId', current_user_id::text,
    'submittedAt', now(),
    'advanceSubmittedAt', now()
  );
  insert into public.app_records (collection_name, id, owner_id, record)
  values ('package_orders', order_id, current_user_id, saved_order);

  return jsonb_build_object('id', order_id, 'record', saved_order);
end;
$$;

revoke all on function public.submit_package_order(jsonb) from public;
grant execute on function public.submit_package_order(jsonb) to authenticated;

create or replace function public.customer_order_action(
  p_order_id text,
  p_action text,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_row public.app_records%rowtype;
  next_record jsonb;
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Sign in to update this order.' using errcode = '28000';
  end if;

  select * into order_row
  from public.app_records
  where collection_name = 'package_orders'
    and id = p_order_id
    and owner_id = current_user_id
  for update;

  if not found then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  next_record := order_row.record;

  if p_action = 'approve_preview' then
    if next_record ->> 'advancePaymentStatus' <> 'Verified'
      or coalesce(next_record ->> 'previewPath', '') = ''
      or next_record ->> 'revisionStatus' in ('Requested', 'In Progress') then
      raise exception 'This preview cannot be approved yet.' using errcode = '22023';
    end if;
    next_record := next_record || jsonb_build_object(
      'previewApproved', true,
      'previewApprovedAt', now(),
      'revisionStatus', 'None',
      'balancePaymentStatus', 'Payment Due',
      'status', 'Balance Payment Due'
    );
  elsif p_action = 'request_revision' then
    if length(coalesce(p_payload ->> 'revisionRequest', '')) not between 1 and 2000
      or next_record ->> 'advancePaymentStatus' <> 'Verified'
      or coalesce(next_record ->> 'previewPath', '') = ''
      or next_record ->> 'balancePaymentStatus' not in ('Payment Due', 'Rejected') then
      raise exception 'This order cannot accept a revision request.' using errcode = '22023';
    end if;
    next_record := next_record || jsonb_build_object(
      'revisionRequest', p_payload ->> 'revisionRequest',
      'revisionRequestedAt', now(),
      'revisionStatus', 'Requested',
      'previewApproved', false,
      'status', 'Revision Requested'
    );
  elsif p_action = 'submit_balance_slip' then
    if coalesce(p_payload ->> 'balanceSlipUrl', '') = ''
      or next_record ->> 'advancePaymentStatus' <> 'Verified'
      or coalesce(next_record ->> 'previewPath', '') = ''
      or next_record ->> 'previewApproved' <> 'true'
      or next_record ->> 'revisionStatus' in ('Requested', 'In Progress')
      or next_record ->> 'balancePaymentStatus' not in ('Payment Due', 'Rejected') then
      raise exception 'Balance payment is not due yet.' using errcode = '22023';
    end if;
    next_record := next_record || jsonb_build_object(
      'balanceSlipUrl', p_payload ->> 'balanceSlipUrl',
      'balanceSubmittedAt', now(),
      'balancePaymentStatus', 'Pending Verification',
      'status', 'Pending Balance Verification'
    );
  elsif p_action = 'submit_advance_slip' then
    if coalesce(p_payload ->> 'advanceSlipUrl', '') = ''
      or next_record ->> 'advancePaymentStatus' <> 'Rejected' then
      raise exception 'An advance slip can only be resubmitted after rejection.' using errcode = '22023';
    end if;
    next_record := next_record || jsonb_build_object(
      'advanceSlipUrl', p_payload ->> 'advanceSlipUrl',
      'slipUrl', p_payload ->> 'advanceSlipUrl',
      'advanceSubmittedAt', now(),
      'advancePaymentStatus', 'Pending Verification',
      'status', 'Pending Verification'
    );
  else
    raise exception 'Unknown customer order action.' using errcode = '22023';
  end if;

  update public.app_records
  set record = next_record, updated_at = now()
  where collection_name = 'package_orders' and id = p_order_id;

  return next_record;
end;
$$;

revoke all on function public.customer_order_action(text, text, jsonb) from public;
grant execute on function public.customer_order_action(text, text, jsonb) to authenticated;

create or replace function public.release_order_with_override(
  p_order_id text,
  p_reason text,
  p_admin_name text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_reason, ''))) not between 1 and 1000 then
    raise exception 'Enter an override reason between 1 and 1,000 characters.' using errcode = '22023';
  end if;

  update public.app_records
  set record = record || jsonb_build_object(
    'releaseOverride', true,
    'releaseOverrideReason', trim(p_reason),
    'releaseOverrideBy', auth.uid()::text,
    'releaseOverrideAt', now(),
    'status', 'Released by Admin'
  ),
  updated_at = now()
  where collection_name = 'package_orders' and id = p_order_id;

  if not found then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  insert into public.order_release_audit (order_id, admin_id, admin_name, reason)
  values (p_order_id, auth.uid(), left(trim(coalesce(p_admin_name, 'Admin')), 100), trim(p_reason));
end;
$$;

revoke all on function public.release_order_with_override(text, text, text) from public;
grant execute on function public.release_order_with_override(text, text, text) to authenticated;

create or replace function public.send_client_chat_message(
  p_client_id uuid,
  p_text text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  sender_profile public.profiles%rowtype;
  customer_profile public.profiles%rowtype;
  sender_role text;
  sender_name text;
  message_time timestamptz := now();
  chat_record jsonb;
begin
  if auth.uid() is null or length(trim(coalesce(p_text, ''))) not between 1 and 2000 then
    raise exception 'A signed-in user and a message of 1 to 2000 characters are required.' using errcode = '22023';
  end if;

  select * into sender_profile from public.profiles where id = auth.uid();
  select * into customer_profile from public.profiles where id = p_client_id;
  sender_role := coalesce(sender_profile.role, 'customer');

  if sender_role = 'admin' then
    sender_name := coalesce(sender_profile.data ->> 'name', sender_profile.email, 'Muxx Team');
  elsif auth.uid() = p_client_id then
    sender_name := coalesce(sender_profile.data ->> 'name', sender_profile.email, 'Client');
  else
    raise exception 'You cannot send messages in this chat.' using errcode = '42501';
  end if;

  chat_record := jsonb_build_object(
    'clientId', p_client_id::text,
    'clientName', coalesce(customer_profile.data ->> 'name', customer_profile.email, 'Client'),
    'clientEmail', coalesce(customer_profile.email, ''),
    'lastMessage', trim(p_text),
    'lastMessageAt', message_time,
    'lastSenderId', auth.uid()::text,
    'lastSenderName', sender_name,
    'lastSenderRole', sender_role
  );

  insert into public.app_records (collection_name, id, owner_id, record)
  values ('clientChats', p_client_id::text, p_client_id, chat_record)
  on conflict (collection_name, id) do update
  set record = excluded.record, updated_at = excluded.updated_at;

  insert into public.app_records (collection_name, id, owner_id, parent_id, record)
  values (
    'clientChatMessages',
    gen_random_uuid()::text,
    p_client_id,
    p_client_id::text,
    jsonb_build_object(
      'text', trim(p_text),
      'senderId', auth.uid()::text,
      'senderName', sender_name,
      'senderRole', sender_role,
      'createdAt', message_time
    )
  );
end;
$$;

revoke all on function public.send_client_chat_message(uuid, text) from public;
grant execute on function public.send_client_chat_message(uuid, text) to authenticated;

drop policy if exists "Chat participants can read chat records" on public.app_records;
create policy "Chat participants can read chat records"
  on public.app_records for select to authenticated
  using (
    collection_name in ('clientChats', 'clientChatMessages')
    and (owner_id = (select auth.uid()) or (select public.is_admin()))
  );

drop policy if exists "No direct client chat writes" on public.app_records;
create policy "No direct client chat writes"
  on public.app_records for insert to authenticated
  with check (false);
drop policy if exists "No direct client chat updates" on public.app_records;
create policy "No direct client chat updates"
  on public.app_records for update to authenticated
  using (collection_name in ('clientChats', 'clientChatMessages') and false)
  with check (false);
drop policy if exists "No direct client chat deletes" on public.app_records;
create policy "No direct client chat deletes"
  on public.app_records for delete to authenticated
  using (collection_name in ('clientChats', 'clientChatMessages') and false);

create table if not exists public.order_release_audit (
  id uuid primary key default gen_random_uuid(),
  order_id text not null,
  admin_id uuid not null references auth.users (id),
  admin_name text not null,
  reason text not null check (length(reason) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.order_release_audit enable row level security;
grant select, insert on public.order_release_audit to authenticated;
drop policy if exists "Admins can manage release audit" on public.order_release_audit;
create policy "Admins can manage release audit"
  on public.order_release_audit for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()) and admin_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit)
values ('user-uploads', 'user-uploads', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "Users and admins can read authorized uploads" on storage.objects;
create policy "Users and admins can read authorized uploads"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'user-uploads'
    and (
      (name like 'profiles/' || (select auth.uid())::text || '/%')
      or (name like 'payment-slips/' || (select auth.uid())::text || '/%')
      or (select public.is_admin())
      or exists (
        select 1 from public.app_records order_row
        where order_row.collection_name = 'package_orders'
          and order_row.owner_id = (select auth.uid())
          and name like 'package-orders/' || order_row.id || '/%'
      )
    )
  );

drop policy if exists "Users can upload own profile and payment files" on storage.objects;
create policy "Users can upload own profile and payment files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'user-uploads'
    and (
      name like 'profiles/' || (select auth.uid())::text || '/%'
      or name like 'payment-slips/' || (select auth.uid())::text || '/%'
    )
  );

drop policy if exists "Users can replace own profile and payment files" on storage.objects;
create policy "Users can replace own profile and payment files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'user-uploads'
    and (name like 'profiles/' || (select auth.uid())::text || '/%' or name like 'payment-slips/' || (select auth.uid())::text || '/%')
  )
  with check (
    bucket_id = 'user-uploads'
    and (name like 'profiles/' || (select auth.uid())::text || '/%' or name like 'payment-slips/' || (select auth.uid())::text || '/%')
  );

drop policy if exists "Admins can upload and change deliverables" on storage.objects;
create policy "Admins can upload and change deliverables"
  on storage.objects for all to authenticated
  using (bucket_id = 'user-uploads' and (select public.is_admin()))
  with check (bucket_id = 'user-uploads' and (select public.is_admin()));

alter publication supabase_realtime add table public.app_records;
