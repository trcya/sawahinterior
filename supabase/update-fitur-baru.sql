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

-- 1b. Pastikan tabel categories ada & terisi kategori aktif (jika belum ada)
create table if not exists public.categories (
  key text primary key,
  roman text not null default 'V',
  label text not null,
  subtitle text not null default '',
  description text not null default '',
  image text not null default '/images/decor.jpg',
  image_position text not null default '50% 50%',
  alt text not null default '',
  subcategories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

insert into public.categories (key, roman, label, subtitle, description, image, image_position, alt, subcategories)
values
  ('kursi', 'I', 'Kursi', 'Kursi santai & sofa linen', 'Koleksi kursi santai kayu, anyaman rotan, dan sofa berlapis kain linen krem.', '/images/chair.jpg', '50% 50%', 'Kategori Kursi', '[{"key":"semua","label":"Semua Kursi"},{"key":"kursi-santai","label":"Kursi Santai"},{"key":"sofa","label":"Sofa Linen"}]'::jsonb),
  ('meja', 'II', 'Meja', 'Meja makan & meja kopi jati', 'Meja makan keluarga dan meja kopi bundar dari kayu pilihan.', '/images/table.jpg', '50% 50%', 'Kategori Meja', '[{"key":"semua","label":"Semua Meja"},{"key":"meja-makan","label":"Meja Makan"},{"key":"meja-kopi","label":"Meja Kopi"}]'::jsonb),
  ('lampu', 'III', 'Lampu', 'Lampu lantai, meja, gantung & dinding', 'Lampu hias bernuansa hangat dari rotan, kain, dan benang.', '/images/decor.jpg', '50% 50%', 'Kategori Lampu', '[{"key":"semua","label":"Semua Lampu"},{"key":"lampu-lantai","label":"Lampu Lantai"},{"key":"lampu-meja","label":"Lampu Meja"},{"key":"lampu-gantung","label":"Lampu Gantung"},{"key":"lampu-dinding","label":"Lampu Dinding"}]'::jsonb),
  ('mirror', 'IV', 'Mirror', 'Cermin rotan & kayu', 'Cermin hias bingkai rotan dan kayu jati untuk ruang tamu atau kamar.', '/images/cabinet.jpg', '50% 50%', 'Kategori Mirror', '[{"key":"semua","label":"Semua Mirror"},{"key":"cermin","label":"Cermin"}]'::jsonb),
  ('wall-decor', 'V', 'Wall Decor', 'Hiasan dinding alami', 'Dekorasi dinding anyaman rotan dan kerajinan tangan khas Bali.', '/images/hero.jpg', '50% 50%', 'Kategori Wall Decor', '[{"key":"semua","label":"Semua Wall Decor"},{"key":"hiasan-dinding","label":"Hiasan Dinding"}]'::jsonb)
on conflict (key) do nothing;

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
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'sawahinterior01@gmail.com'
  );

-- Seed 8 kartu kategori Landing Page ke site_settings (jika belum ada)
insert into public.site_settings (key, value)
values (
  'collection_tiles',
  '[
    {"id":"pendant-lamp","group":"lighting","title":"PENDANT LAMP","href":"/kategori/lampu?sub=lampu-gantung","image":"/images/lamp-pendant.jpg","imagePosition":"50% 50%","subcategories":[{"key":"lampu-gantung","label":"Lampu Gantung"}]},
    {"id":"table-lamp","group":"lighting","title":"TABLE LAMP","href":"/kategori/lampu?sub=lampu-meja","image":"/images/decor.jpg","imagePosition":"50% 50%","subcategories":[{"key":"lampu-meja","label":"Lampu Meja"}]},
    {"id":"standing-lamp","group":"lighting","title":"STANDING LAMP","href":"/kategori/lampu?sub=lampu-lantai","image":"/images/decor.jpg","imagePosition":"50% 50%","subcategories":[{"key":"lampu-lantai","label":"Lampu Lantai"}]},
    {"id":"wall-lamp","group":"lighting","title":"WALL LAMP","href":"/kategori/lampu?sub=lampu-dinding","image":"/images/decor.jpg","imagePosition":"50% 50%","subcategories":[{"key":"lampu-dinding","label":"Lampu Dinding"}]},
    {"id":"object-table","group":"object","title":"TABLE","href":"/kategori/meja","image":"/images/table.jpg","imagePosition":"50% 50%","subcategories":[{"key":"meja-makan","label":"Meja Makan"},{"key":"meja-kopi","label":"Meja Kopi"}]},
    {"id":"object-chair","group":"object","title":"CHAIR","href":"/kategori/kursi","image":"/images/chair.jpg","imagePosition":"50% 50%","subcategories":[{"key":"kursi-santai","label":"Kursi Santai"},{"key":"sofa","label":"Sofa Linen"}]},
    {"id":"object-mirror","group":"object","title":"MIRROR","href":"/kategori/mirror","image":"/images/cabinet.jpg","imagePosition":"50% 50%","subcategories":[{"key":"cermin","label":"Cermin"}]},
    {"id":"object-wall-decor","group":"object","title":"WALL DECOR","href":"/kategori/wall-decor","image":"/images/hero.jpg","imagePosition":"50% 50%","subcategories":[{"key":"hiasan-dinding","label":"Hiasan Dinding"}]}
  ]'::jsonb
)
on conflict (key) do nothing;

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
