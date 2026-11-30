-- Allow whatsappSettings and whatsappLogs in app_records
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
      'whatsappMessages'
    )
  );
