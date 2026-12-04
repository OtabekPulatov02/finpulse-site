alter table private.setup add column if not exists owner_email text not null default 'pulatovotabek027@gmail.com';
create or replace function public.owner_setup_claim(p_hash text) returns text language plpgsql security definer set search_path = '' as $$
declare e text;
begin
  if exists (select 1 from public.profiles where role = 'owner' and is_active) then return null; end if;
  update private.setup set used_at = now() where id = 1 and used_at is null and code_hash = p_hash returning owner_email into e;
  return e;
end $$;
create or replace function public.owner_setup_release() returns void language sql security definer set search_path = '' as $$ update private.setup set used_at = null where id = 1; $$;
revoke all on function public.owner_setup_claim(text) from public, anon, authenticated;
revoke all on function public.owner_setup_release() from public, anon, authenticated;
grant execute on function public.owner_setup_claim(text) to service_role;
grant execute on function public.owner_setup_release() to service_role;
create or replace function public.owner_setup_open() returns boolean language sql security definer set search_path = '' stable as $$
  select not exists (select 1 from public.profiles where role = 'owner' and is_active) and exists (select 1 from private.setup where used_at is null);
$$;
revoke all on function public.owner_setup_open() from public;
grant execute on function public.owner_setup_open() to anon, authenticated, service_role;
