-- MIRZA CLOTHS ecommerce schema. Run in Supabase SQL Editor.
-- Keep the existing custom-order `orders` table intact; ready-to-wear orders use `store_orders`.
create extension if not exists pgcrypto;
create table if not exists public.categories(
 id uuid primary key default gen_random_uuid(), name text unique not null, image text,
 created_at timestamptz not null default now()
);
create table if not exists public.products(
 id uuid primary key default gen_random_uuid(), name text not null, category text not null,
 price integer not null check(price>=0), mrp integer not null default 0 check(mrp>=0), compare_at integer not null default 0 check(compare_at>=0),
 tag text, description text, sizes text[] not null default '{}', colors text[] not null default '{}',
 stock integer not null default 0 check(stock>=0), image text not null, images text[] not null default '{}',
 features text[] not null default '{}', material text, care text, sku text,
 active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists products_active_idx on public.products(active,created_at desc);
create table if not exists public.store_orders(
 id uuid primary key default gen_random_uuid(), order_number text unique not null,
 customer_name text, phone text, email text, items jsonb not null,
 items_summary text, subtotal integer not null default 0 check(subtotal>=0), shipping_fee integer not null default 0 check(shipping_fee>=0), total integer not null check(total>=0), currency text not null default 'INR',
 status text not null default 'New' check(status in('New','Confirmed','Packed','Shipped','Delivered','Cancelled')),
 payment_status text not null default 'pending' check(payment_status in('pending','paid','failed','refunded')),
 razorpay_order_id text, razorpay_payment_id text, payment_method text, upi_reference text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.store_orders add column if not exists payment_method text;
alter table public.store_orders add column if not exists upi_reference text;
create index if not exists store_orders_created_idx on public.store_orders(created_at desc);
create table if not exists public.site_settings(
 key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_orders enable row level security;
alter table public.site_settings enable row level security;
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon,authenticated using(active);
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select to anon,authenticated using(true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage store orders" on public.store_orders;
create policy "Admins manage store orders" on public.store_orders for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
grant select on public.products,public.categories to anon,authenticated;
grant insert,update,delete,select on public.products,public.categories to authenticated;
grant select,update on public.store_orders to authenticated;
grant select,insert,update,delete on public.site_settings to authenticated;
-- Storage bucket: product-media. Admins upload; storefront visitors can view public product images.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-media','product-media',true,104857600,array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime'])
on conflict(id) do update set public=true,file_size_limit=104857600,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime'];
drop policy if exists "Public can view product media" on storage.objects;
create policy "Public can view product media" on storage.objects for select to anon,authenticated using(bucket_id='product-media');
drop policy if exists "Admins upload product media" on storage.objects;
create policy "Admins upload product media" on storage.objects for insert to authenticated with check(bucket_id='product-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins update product media" on storage.objects;
create policy "Admins update product media" on storage.objects for update to authenticated using(bucket_id='product-media' and (auth.jwt()->'app_metadata'->>'role')='admin') with check(bucket_id='product-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins delete product media" on storage.objects;
create policy "Admins delete product media" on storage.objects for delete to authenticated using(bucket_id='product-media' and (auth.jwt()->'app_metadata'->>'role')='admin');
create or replace function public.decrement_product_stock(product_id uuid, quantity integer)
returns void language sql security definer set search_path=public as $$
 update public.products set stock=greatest(0,stock-quantity),updated_at=now() where id=product_id and quantity>0;
$$;
revoke all on function public.decrement_product_stock(uuid,integer) from public,anon,authenticated;
grant execute on function public.decrement_product_stock(uuid,integer) to service_role;
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings for select to anon,authenticated using(key in ('storefront','banners','navigation','video_templates','custom_pages','story_photo'));
alter table public.store_orders add column if not exists delivery_address text;
alter table public.store_orders add column if not exists subtotal integer not null default 0;
alter table public.store_orders add column if not exists shipping_fee integer not null default 0;
-- Empty starter inventory by design: upload your real products in Admin Studio.
-- Category names are starter navigation only; category photos can be uploaded in Admin.
insert into public.categories(name,image) values
('T-Shirts',null),('Dresses',null),('Shirts',null),('Bottoms',null),
('Co-ord Sets',null),('Hoodies',null),('Denim',null),('Outerwear',null),('Accessories',null)
on conflict(name) do nothing;

-- Safe upgrades for projects that ran an earlier schema version.
alter table public.products add column if not exists mrp integer not null default 0;
alter table public.products add column if not exists features text[] not null default '{}';
alter table public.products add column if not exists material text;
alter table public.products add column if not exists care text;
alter table public.products add column if not exists sku text;

-- If an earlier draft schema was already run, clear only its clearly marked demo catalogue.
delete from public.products where tag='SAMPLE' or description ilike 'Sample %';

create unique index if not exists store_orders_razorpay_payment_uidx on public.store_orders(razorpay_payment_id) where razorpay_payment_id is not null;
create or replace function public.finalize_paid_store_order(order_data jsonb)
returns text language plpgsql security definer set search_path=public as $$
declare item jsonb; qty integer; product_uuid uuid; order_ref text;
begin
  order_ref := order_data->>'order_number';
  for item in select * from jsonb_array_elements(order_data->'items') loop
    qty := greatest(1,least(10,(item->>'qty')::integer));
    product_uuid := (item->>'id')::uuid;
    update public.products set stock=stock-qty,updated_at=now() where id=product_uuid and active=true and stock>=qty;
    if not found then raise exception 'Insufficient stock for product %', product_uuid; end if;
  end loop;
  insert into public.store_orders(order_number,customer_name,phone,email,delivery_address,items,items_summary,subtotal,shipping_fee,total,currency,status,payment_status,razorpay_order_id,razorpay_payment_id)
  values(order_ref,order_data->>'customer_name',order_data->>'phone',order_data->>'email',order_data->>'delivery_address',order_data->'items',order_data->>'items_summary',(order_data->>'subtotal')::integer,(order_data->>'shipping_fee')::integer,(order_data->>'total')::integer,'INR','Confirmed','paid',order_data->>'razorpay_order_id',order_data->>'razorpay_payment_id');
  return order_ref;
end;
$$;
revoke all on function public.finalize_paid_store_order(jsonb) from public,anon,authenticated;
grant execute on function public.finalize_paid_store_order(jsonb) to service_role;

insert into public.site_settings(key,value) values('storefront','{\"whatsapp\":\"918976138535\",\"upi\":\"918976138535@waicici\",\"shipping\":1499,\"shippingFee\":99,\"announcement\":\"COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹1,499\"}'::jsonb) on conflict(key) do nothing;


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
