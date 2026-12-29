-- Allow photoAlbums in app_records and allow public read for active albums

alter table public.app_records
  drop constraint if exists app_records_collection_name_check;

alter table public.app_records
  add constraint app_records_collection_name_check check (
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
      'clientChatMessages',
      'whatsappSettings',
      'whatsappLogs',
      'whatsappMessages',
      'photoAlbums'
    )
  );

drop policy if exists "Public can read published content" on public.app_records;
create policy "Public can read published content"
  on public.app_records for select to anon, authenticated
  using (
    (collection_name in ('projects', 'packages', 'pricing_services', 'brands', 'photoAlbums')
      and not (record ? 'active' and record->>'active' = 'false'))
    or (collection_name = 'reviews' and record->>'approved' = 'true')
  );
