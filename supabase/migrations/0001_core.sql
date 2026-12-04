-- FinPulse platform: core schema, roles, RLS
create extension if not exists pgcrypto;

-- ---------- roles ----------
create type public.app_role as enum ('owner', 'admin', 'content_manager', 'leads_manager', 'support', 'viewer');
create type public.lead_status as enum ('new', 'in_progress', 'waiting', 'won', 'lost', 'spam');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.app_role not null default 'viewer',
  is_active boolean not null default false,          -- nobody gets in until an admin activates them
  telegram_username text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- every new auth user gets an inactive viewer profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- role helpers (security definer, fixed search_path, no recursion through RLS)
create or replace function public.current_role_name() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = auth.uid() and p.is_active
$$;
create or replace function public.has_role(roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.role = any(roles) from public.profiles p where p.id = auth.uid() and p.is_active), false)
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active)
$$;
revoke execute on function public.current_role_name(), public.has_role(public.app_role[]), public.is_staff() from anon;

-- updated_at helper
create or replace function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- site-wide settings (singletons) ----------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  active_theme text not null default 'a',
  active_loader text not null default 'silk',
  loader_mode text not null default 'full' check (loader_mode in ('full', 'short', 'off')),
  default_locale text not null default 'ru',
  locales text[] not null default array['ru', 'uz', 'en'],
  seo jsonb not null default '{}',                    -- {ru:{title,description}, uz:{...}, en:{...}}
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.contacts (
  id smallint primary key default 1 check (id = 1),
  phone text, phone_alt text, email text,
  address jsonb not null default '{}',                -- {ru, uz, en}
  telegram text, instagram text, facebook text, whatsapp text, linkedin text, youtube text,
  map_url text,
  work_hours jsonb not null default '{}',
  legal_name text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- ---------- themes ----------
create table public.themes (
  slug text primary key,                              -- a..h, later custom
  name text not null,
  description text,
  is_enabled boolean not null default true,
  is_custom boolean not null default false,
  accent text,                                        -- admin UI picks this up
  palette jsonb not null default '{}',
  settings jsonb not null default '{}',               -- theme-only places (hero banner, signature block)
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------- shared content ----------
create table public.sections (                         -- shared blocks: hero, intro, process, relocation, cta…
  key text primary key,
  sort int not null default 0,
  is_visible boolean not null default true,
  data jsonb not null default '{}',                   -- localized fields: {"title":{"ru":"…","uz":"…","en":"…"}, …}
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null default 'main',              -- main | extra | relocation
  sort int not null default 0,
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  title jsonb not null, summary jsonb not null default '{}', details jsonb not null default '[]',
  tags jsonb not null default '[]', cta jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.pricing_plans (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  is_visible boolean not null default true,
  is_highlighted boolean not null default false,
  name jsonb not null,
  price numeric(14,2), price_prefix jsonb not null default '{}', currency text not null default 'UZS',
  period jsonb not null default '{}', features jsonb not null default '[]', note jsonb not null default '{}',
  cta jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0, is_published boolean not null default false,
  service_slug text references public.services(slug) on update cascade on delete set null,
  title jsonb not null, client jsonb not null default '{}', task jsonb not null default '{}',
  solution jsonb not null default '{}', result jsonb not null default '{}',
  image_path text, updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0, is_published boolean not null default false,
  author text not null, role jsonb not null default '{}', company text,
  quote jsonb not null, avatar_path text, consent_on_file boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.client_logos (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0, is_published boolean not null default false,
  name text not null, logo_path text, url text, consent_on_file boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0, is_visible boolean not null default true,
  question jsonb not null, answer jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.translations (                     -- UI strings, online editor
  key text primary key,
  ru text, uz text, en text,
  context text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.loaders (
  slug text primary key,
  name text not null,
  lottie_dark jsonb, lottie_light jsonb,
  is_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------- leads ----------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  created_at timestamptz not null default now(),
  status public.lead_status not null default 'new',
  name text not null check (char_length(name) between 1 and 120),
  phone text check (char_length(phone) <= 40),
  email text check (char_length(email) <= 160),
  company text check (char_length(company) <= 160),
  service text check (char_length(service) <= 120),
  message text check (char_length(message) <= 4000),
  locale text, theme text, page text,
  utm jsonb not null default '{}',
  ip_hash text, user_agent text,
  assigned_to uuid references auth.users(id),
  telegram_message_id bigint,
  notes text,
  updated_at timestamptz not null default now()
);
create index leads_created_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status);

create table public.lead_events (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads(id) on delete cascade,
  actor uuid references auth.users(id),
  kind text not null,                                 -- status_change | note | assign | telegram
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.rate_limits (                       -- used by the submit-lead edge function
  bucket text primary key, hits int not null default 0, window_start timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid, action text not null, entity text not null, entity_id text,
  diff jsonb, created_at timestamptz not null default now()
);

-- touch triggers
do $$ declare t text; begin
  foreach t in array array['profiles','site_settings','contacts','themes','sections','services','pricing_plans','cases','testimonials','client_logos','faqs','translations','loaders','leads'] loop
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch()', t);
  end loop;
end $$;

-- generic audit trigger for content + settings
create or replace function public.audit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor, action, entity, entity_id, diff)
  values (auth.uid(), tg_op, tg_table_name,
          coalesce((case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'id',
                   (case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'key',
                   (case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'slug'),
          case when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
               when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','site_settings','contacts','themes','sections','services','pricing_plans','cases','testimonials','client_logos','faqs','translations','loaders'] loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$s for each row execute function public.audit()', t);
  end loop;
end $$;

-- lead status changes are logged as events
create or replace function public.lead_status_event() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    insert into public.lead_events (lead_id, actor, kind, payload) values (new.id, auth.uid(), 'status_change', jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  if new.assigned_to is distinct from old.assigned_to then
    insert into public.lead_events (lead_id, actor, kind, payload) values (new.id, auth.uid(), 'assign', jsonb_build_object('to', new.assigned_to));
  end if;
  return new;
end $$;
create trigger leads_events after update on public.leads for each row execute function public.lead_status_event();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.contacts enable row level security;
alter table public.themes enable row level security;
alter table public.sections enable row level security;
alter table public.services enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.cases enable row level security;
alter table public.testimonials enable row level security;
alter table public.client_logos enable row level security;
alter table public.faqs enable row level security;
alter table public.translations enable row level security;
alter table public.loaders enable row level security;
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;
alter table public.rate_limits enable row level security;   -- no policies: service role only
alter table public.audit_log enable row level security;

-- profiles
create policy "profiles: self read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(array['owner','admin']::public.app_role[]));
create policy "profiles: admin manage" on public.profiles for update to authenticated
  using (public.has_role(array['owner','admin']::public.app_role[]))
  with check (public.has_role(array['owner','admin']::public.app_role[]) and (role <> 'owner' or public.has_role(array['owner']::public.app_role[])));
create policy "profiles: self name" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role_name() and is_active = true);

-- public read of published content (anon + staff)
create policy "public read" on public.site_settings for select using (true);
create policy "public read" on public.contacts for select using (true);
create policy "public read" on public.themes for select using (is_enabled or public.is_staff());
create policy "public read" on public.sections for select using (is_visible or public.is_staff());
create policy "public read" on public.services for select using (is_visible or public.is_staff());
create policy "public read" on public.pricing_plans for select using (is_visible or public.is_staff());
create policy "public read" on public.cases for select using (is_published or public.is_staff());
create policy "public read" on public.testimonials for select using (is_published or public.is_staff());
create policy "public read" on public.client_logos for select using (is_published or public.is_staff());
create policy "public read" on public.faqs for select using (is_visible or public.is_staff());
create policy "public read" on public.translations for select using (true);
create policy "public read" on public.loaders for select using (is_enabled or public.is_staff());

-- content writers
do $$ declare t text; begin
  foreach t in array array['sections','services','pricing_plans','cases','testimonials','client_logos','faqs','translations','themes','loaders'] loop
    execute format($f$create policy "content write" on public.%1$s for all to authenticated
      using (public.has_role(array['owner','admin','content_manager']::public.app_role[]))
      with check (public.has_role(array['owner','admin','content_manager']::public.app_role[]))$f$, t);
  end loop;
end $$;
-- settings + contacts: admins only (theme switch, loader, contacts)
create policy "admin write" on public.site_settings for update to authenticated using (public.has_role(array['owner','admin']::public.app_role[])) with check (public.has_role(array['owner','admin']::public.app_role[]));
create policy "admin write" on public.contacts for update to authenticated using (public.has_role(array['owner','admin','content_manager']::public.app_role[])) with check (public.has_role(array['owner','admin','content_manager']::public.app_role[]));

-- leads: no anon access at all (inserts go through the edge function with the service role)
create policy "leads read" on public.leads for select to authenticated using (public.has_role(array['owner','admin','leads_manager','support','viewer']::public.app_role[]));
create policy "leads update" on public.leads for update to authenticated using (public.has_role(array['owner','admin','leads_manager','support']::public.app_role[])) with check (public.has_role(array['owner','admin','leads_manager','support']::public.app_role[]));
create policy "leads delete" on public.leads for delete to authenticated using (public.has_role(array['owner','admin']::public.app_role[]));
create policy "lead events read" on public.lead_events for select to authenticated using (public.has_role(array['owner','admin','leads_manager','support','viewer']::public.app_role[]));
create policy "lead events note" on public.lead_events for insert to authenticated with check (actor = auth.uid() and kind = 'note' and public.has_role(array['owner','admin','leads_manager','support']::public.app_role[]));
create policy "audit read" on public.audit_log for select to authenticated using (public.has_role(array['owner','admin']::public.app_role[]));

-- storage: public media bucket, writes by content roles
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/png','image/jpeg','image/webp','image/svg+xml','application/json'])
on conflict (id) do nothing;
create policy "media read" on storage.objects for select using (bucket_id = 'media');
create policy "media write" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role(array['owner','admin','content_manager']::public.app_role[]));
create policy "media update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role(array['owner','admin','content_manager']::public.app_role[]));
create policy "media delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role(array['owner','admin','content_manager']::public.app_role[]));
