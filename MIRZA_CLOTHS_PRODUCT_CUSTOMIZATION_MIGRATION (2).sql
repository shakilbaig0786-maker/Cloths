-- MIRZA CLOTHS: product detail + custom order + animation wheel migration
-- Safe to run after the original MIRZA_CLOTHS_DATABASE_UPDATED.sql

-- Additional MIRZA CLOTHS custom-order and animation showcase support.
alter table public.products add column if not exists fabric text;
alter table public.products add column if not exists care_instructions text;
alter table public.products add column if not exists mrp integer not null default 0 check(mrp>=0);
alter table public.products add column if not exists features text[] not null default '{}';

create table if not exists public.customization_requests(
 id uuid primary key default gen_random_uuid(),
 customer_name text not null,
 phone text not null,
 garment_type text,
 service_type text,
 fabric_preference text,
 budget_inr integer,
 measurements text,
 design_notes text,
 reference_image_url text,
 status text not null default 'new' check(status in('new','contacted','quoted','accepted','completed','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.customization_requests enable row level security;
drop policy if exists "Public can submit customization requests" on public.customization_requests;
create policy "Public can submit customization requests" on public.customization_requests for insert to anon,authenticated with check(true);
drop policy if exists "Admins manage customization requests" on public.customization_requests;
create policy "Admins manage customization requests" on public.customization_requests for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
grant insert on public.customization_requests to anon,authenticated;
grant select,update,delete on public.customization_requests to authenticated;

create table if not exists public.animation_showcases(
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text,
 template_media_url text not null,
 media_type text not null default 'video' check(media_type in('video','image')),
 selected_product_ids uuid[] not null default '{}',
 garment_overlay_url text,
 overlay_config jsonb not null default '{}'::jsonb,
 published boolean not null default false,
 display_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.animation_showcases enable row level security;
drop policy if exists "Public can read published animation showcases" on public.animation_showcases;
create policy "Public can read published animation showcases" on public.animation_showcases for select to anon,authenticated using(published=true);
drop policy if exists "Admins manage animation showcases" on public.animation_showcases;
create policy "Admins manage animation showcases" on public.animation_showcases for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
grant select on public.animation_showcases to anon,authenticated;
grant insert,update,delete,select on public.animation_showcases to authenticated;
