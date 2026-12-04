-- NOT YET APPLIED (needs confirmation in Supabase prompt)
drop policy if exists "profiles: admin manage" on public.profiles;
create policy "profiles: admin manage" on public.profiles for update to authenticated
  using (private.has_role(array['owner'::app_role]) or (private.has_role(array['admin'::app_role]) and role not in ('owner','admin') and id <> auth.uid()))
  with check (private.has_role(array['owner'::app_role]) or (private.has_role(array['admin'::app_role]) and role not in ('owner','admin')));
