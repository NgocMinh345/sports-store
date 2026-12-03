-- ============================================================================
-- VELOCITY — Schema Supabase (Postgres)
-- Chạy toàn bộ file này trong Supabase Dashboard → SQL Editor → New query.
-- Chạy xong mới chạy supabase/seed.sql (seed cần bảng products/vouchers).
-- Yêu cầu: bật "Confirm email" TẮT trong Authentication → Providers → Email
-- (hoặc để bật thì user phải bấm link xác nhận trong mail mới đăng nhập được).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. profiles — hồ sơ người dùng (1-1 với auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. products — danh mục sản phẩm (đồng bộ với lib/data.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  old_price integer check (old_price is null or old_price >= 0),
  discount_percent integer,
  rating numeric(2, 1) not null default 0,
  review_count integer not null default 0,
  category text not null,
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. product_variants — tồn kho theo từng màu + size
-- ---------------------------------------------------------------------------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  color text not null,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  price_override integer check (price_override is null or price_override >= 0),
  unique (product_id, color, size)
);

-- ---------------------------------------------------------------------------
-- 4. vouchers — mã giảm giá (kiểm tra ở server, không tin client)
-- ---------------------------------------------------------------------------
create table if not exists public.vouchers (
  code text primary key,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order integer not null default 0 check (min_order >= 0),
  expires_at timestamptz,
  active boolean not null default true
);

-- ---------------------------------------------------------------------------
-- 5. orders + order_items — đơn hàng
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_name text not null,
  phone text not null,
  email text not null,
  address text not null,
  province text not null,
  district text not null,
  ward text not null,
  note text not null default '',
  payment_method text not null check (payment_method in ('momo', 'zalopay', 'cod')),
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  status text not null default 'Đã đặt'
    check (status in ('Đã đặt', 'Đang giao', 'Hoàn thành', 'Đã hủy')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  product_name text not null,
  color text not null,
  size text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),
  image text not null default ''
);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);
create index if not exists orders_user_id_idx
  on public.orders (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 6. reviews — đánh giá (1 user chỉ viết 1 đánh giá / sản phẩm;
--    viết lại sẽ cập nhật đánh giá cũ bằng upsert ở phía client)
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  user_name text not null,
  rating integer not null check (rating between 1 and 5),
  content text not null,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

-- ---------------------------------------------------------------------------
-- 7. wishlist_items — sản phẩm yêu thích (khóa chính gộp user + product)
-- ---------------------------------------------------------------------------
create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ============================================================================
-- Row Level Security — bật ở mọi bảng có dữ liệu người dùng
-- (service role key bypass RLS, chỉ dùng ở API route phía server)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlist_items enable row level security;

-- products / variants: đọc công khai (kể cả khách chưa đăng nhập)
drop policy if exists "products_read_public" on public.products;
create policy "products_read_public" on public.products
  for select using (true);

drop policy if exists "variants_read_public" on public.product_variants;
create policy "variants_read_public" on public.product_variants
  for select using (true);

-- vouchers: KHÔNG cho đọc trực tiếp (kiểm tra mã qua API route server);
-- không tạo policy select nào cho vouchers.

-- orders: chỉ chủ sở hữu được xem đơn của mình; insert chỉ qua service role
-- (API route), nhưng vẫn cho policy insert-own để phòng khi client gọi trực tiếp.
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);

-- order_items: chỉ xem được khi đơn thuộc về mình
drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own" on public.order_items
  for select using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

-- reviews: đọc công khai; chỉ user đăng nhập được thêm/sửa/xóa của mình
drop policy if exists "reviews_read_public" on public.reviews;
create policy "reviews_read_public" on public.reviews
  for select using (true);

drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own" on public.reviews
  for update using (auth.uid() = user_id);

drop policy if exists "reviews_delete_own" on public.reviews;
create policy "reviews_delete_own" on public.reviews
  for delete using (auth.uid() = user_id);

-- wishlist_items: mọi thao tác chỉ trên hàng của chính mình
drop policy if exists "wishlist_all_own" on public.wishlist_items;
create policy "wishlist_all_own" on public.wishlist_items
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- profiles: tự đọc/sửa hồ sơ của mình
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ============================================================================
-- Trigger: tự tạo profile khi có user mới trong auth.users
-- (chạy bằng security definer nên vượt qua RLS)
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Hàm trừ kho nguyên tử cho 1 biến thể (gọi từ API route bằng service role).
-- Chỉ trừ khi còn đủ hàng; trả về số lượng còn lại, hoặc NULL khi không đủ.
-- ============================================================================
create or replace function public.decrement_stock(
  p_product_id text,
  p_color text,
  p_size text,
  p_qty integer
)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.product_variants
  set stock = stock - p_qty
  where product_id = p_product_id
    and color = p_color
    and size = p_size
    and stock >= p_qty
  returning stock;
$$;
