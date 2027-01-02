-- =========================================================================
-- Sawah Interior — UPDATE DATABASE AMAN (TANPA RESET / TANPA HAPUS DATA)
-- Jalankan file ini di Supabase -> SQL Editor -> Run.
-- Semua produk, kategori, dan data yang sudah ada TETAP AMAN.
-- =========================================================================

-- 1. Tambah kolom addons, colors, option_groups & finishing pada tabel products (jika belum ada)
alter table public.products
  add column if not exists addons jsonb not null default '[]'::jsonb,
  add column if not exists colors jsonb not null default '[]'::jsonb,
  add column if not exists option_groups jsonb not null default '[]'::jsonb,
  add column if not exists finishing text;

-- 2. Buat tabel projects untuk menu Our Project (jika belum ada)
create table if not exists public.projects (
  id text primary key,
  roman text not null default 'I',
  title text not null,
  type text not null default '',
  scope text not null default '',
  year text not null default '2026',
  image text not null default '/images/hero.jpg',
  alt text not null default '',
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  using (true);

drop policy if exists "Authenticated manage projects" on public.projects;
create policy "Authenticated manage projects"
  on public.projects for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

-- 3. Buat tabel site_settings untuk Background Hero & Koleksi Home (jika belum ada)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Authenticated manage site_settings" on public.site_settings;
create policy "Authenticated manage site_settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

-- 4. Perketat RLS tabel & Storage agar hanya email admin resmi yang bisa ubah/hapus data
drop policy if exists "Authenticated manage categories" on public.categories;
create policy "Authenticated manage categories"
  on public.categories for all
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated manage products" on public.products;
create policy "Authenticated manage products"
  on public.products for all
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated read inquiries" on public.inquiries;
create policy "Authenticated read inquiries"
  on public.inquiries for select
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated update inquiries" on public.inquiries;
create policy "Authenticated update inquiries"
  on public.inquiries for update
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated delete inquiries" on public.inquiries;
create policy "Authenticated delete inquiries"
  on public.inquiries for delete
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated upload product images" on storage.objects;
create policy "Authenticated upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

drop policy if exists "Authenticated delete product images" on storage.objects;
create policy "Authenticated delete product images"
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );
