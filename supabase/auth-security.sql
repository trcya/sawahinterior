-- =========================================================================
-- Sawah Interior — Kunci Keamanan RLS (Jalankan di Supabase -> SQL Editor)
-- Setelah membuat user admin di Authentication -> Users:
--   Email: sawahinterior01@gmail.com
--   (Auto Confirm User: ON)
--   Matikan "Enable Sign Ups" di Authentication -> Providers -> Email
-- =========================================================================

-- 1. Kunci tabel PRODUCTS (publik hanya bisa melihat, admin login bisa kelola)
drop policy if exists "Admin demo manage products" on public.products;
drop policy if exists "Public can read products" on public.products;
drop policy if exists "Authenticated manage products" on public.products;

create policy "Public can read products"
  on public.products for select
  using (true);

create policy "Authenticated manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 2. Kunci tabel CATEGORIES (publik hanya bisa melihat, admin login bisa kelola)
drop policy if exists "Admin demo manage categories" on public.categories;
drop policy if exists "Public can read categories" on public.categories;
drop policy if exists "Authenticated manage categories" on public.categories;

create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Authenticated manage categories"
  on public.categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 3. Kunci tabel INQUIRIES (publik hanya bisa kirim, hanya admin login bisa baca/ubah/hapus)
drop policy if exists "Admin demo manage inquiries" on public.inquiries;
drop policy if exists "Public can insert inquiries" on public.inquiries;
drop policy if exists "Authenticated manage inquiries" on public.inquiries;

create policy "Public can insert inquiries"
  on public.inquiries for insert
  with check (true);

create policy "Authenticated manage inquiries"
  on public.inquiries for select
  using (auth.role() = 'authenticated');

create policy "Authenticated update inquiries"
  on public.inquiries for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated delete inquiries"
  on public.inquiries for delete
  using (auth.role() = 'authenticated');

-- 4. Kunci Storage bucket `product-images`
drop policy if exists "Demo upload product images" on storage.objects;
drop policy if exists "Public can view product images" on storage.objects;
drop policy if exists "Authenticated upload product images" on storage.objects;
drop policy if exists "Authenticated delete product images" on storage.objects;

create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Authenticated delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
