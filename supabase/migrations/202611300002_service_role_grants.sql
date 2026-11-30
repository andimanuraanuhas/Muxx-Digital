-- Grant full privileges to service_role so Edge Functions can read/write app_records and profiles
grant usage on schema public to service_role;
grant all on table public.app_records to service_role;
grant all on table public.profiles to service_role;
