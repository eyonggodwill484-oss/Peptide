-- Wardiere Peptide eCommerce — Phase 3 schema
-- Tables: customers, orders, order_items, reviews

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  postal_code text,
  country text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_email_idx on public.customers (email);

create trigger customers_set_updated_at
  before update on public.customers
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique
    default ('ORD-' || lpad(nextval('public.order_number_seq')::text, 6, '0')),
  customer_id uuid not null references public.customers (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  subtotal numeric(10, 2) not null default 0 check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(10, 2) not null default 0 check (total >= 0),
  shipping_address jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_id_idx on public.orders (customer_id);
create index orders_status_idx on public.orders (status);
create index orders_created_at_idx on public.orders (created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  author_name text not null,
  author_email text,
  rating smallint not null check (rating between 1 and 5),
  title text,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reviews_product_id_idx on public.reviews (product_id);
create index reviews_status_idx on public.reviews (status);

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row
  execute function public.set_updated_at();

-- Keep products.rating in sync with the average of its approved reviews.
create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
as $$
begin
  if new is not null then
    update public.products
    set rating = coalesce(
      (
        select round(avg(rating)::numeric, 1)
        from public.reviews
        where product_id = new.product_id and status = 'approved'
      ),
      0
    )
    where id = new.product_id;
  end if;

  -- A review moved to a different product (or was deleted): also refresh
  -- the product it used to belong to.
  if old is not null and (new is null or old.product_id <> new.product_id) then
    update public.products
    set rating = coalesce(
      (
        select round(avg(rating)::numeric, 1)
        from public.reviews
        where product_id = old.product_id and status = 'approved'
      ),
      0
    )
    where id = old.product_id;
  end if;

  return null;
end;
$$;

create trigger reviews_refresh_product_rating
  after insert or update or delete on public.reviews
  for each row
  execute function public.refresh_product_rating();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Customers and orders hold personal data with no public storefront read/write
-- flow yet, so they're admin-only. Reviews expose only approved rows publicly
-- (for a future storefront reviews UI); writes stay admin-only.
-- ---------------------------------------------------------------------------
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

create policy "customers_admin_all" on public.customers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "orders_admin_all" on public.orders
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "order_items_admin_all" on public.order_items
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "reviews_public_read_approved" on public.reviews
  for select using (status = 'approved' or auth.role() = 'authenticated');
create policy "reviews_admin_write" on public.reviews
  for insert with check (auth.role() = 'authenticated');
create policy "reviews_admin_update" on public.reviews
  for update using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "reviews_admin_delete" on public.reviews
  for delete using (auth.role() = 'authenticated');
