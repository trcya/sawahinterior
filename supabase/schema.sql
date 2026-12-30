-- =========================================================================
-- Sawah Interior — Supabase Schema (Jalankan di Supabase -> SQL Editor)
-- =========================================================================

-- 1. Tabel Produk
create table if not exists public.products (
  id text primary key,
  title text not null,
  category text not null check (category in ('kursi', 'meja', 'lemari', 'lampu')),
  subcategory text not null,
  subcategory_label text not null,
  category_label text not null,
  short_material text not null,
  material text not null,
  materials text[] not null default '{}',
  price text not null,
  dimensi text not null default 'Custom',
  lead_time text not null default 'Pre-Order: 2–4 Minggu',
  note text,
  description text not null default '',
  image text not null,
  gallery text[] not null default '{}',
  alt text not null,
  sizes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Tabel Pesanan / Inquiries (WhatsApp & Form Kontak)
create table if not exists public.inquiries (
  id text primary key,
  customer text not null,
  phone text not null,
  product text not null,
  size text not null default 'Medium',
  qty integer not null default 1 check (qty > 0),
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'quoted', 'completed')),
  created_at timestamptz not null default now()
);

-- 3. Aktifkan Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.inquiries enable row level security;

-- Policy dasar: publik bisa melihat katalog produk
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

-- Policy demo admin (ganti dengan `auth.role() = 'authenticated'` setelah Login Admin aktif)
drop policy if exists "Admin demo manage products" on public.products;
create policy "Admin demo manage products"
  on public.products for all
  using (true)
  with check (true);

drop policy if exists "Admin demo manage inquiries" on public.inquiries;
create policy "Admin demo manage inquiries"
  on public.inquiries for all
  using (true)
  with check (true);

-- 4. Seed Data Awal Produk Sawah Interior
insert into public.products (
  id, title, category, subcategory, subcategory_label, category_label,
  short_material, material, materials, price, dimensi, lead_time, note,
  description, image, gallery, alt, sizes
) values
(
  'kursi-santai-padi', 'Kursi Santai Padi', 'kursi', 'kursi-santai', 'Kursi Santai', 'Kursi',
  'Kayu & Rotan', 'Kayu jati solid, anyaman rotan alami, bantalan linen krem',
  array['Kayu Jati Solid', 'Anyaman Rotan Alami', 'Kain Linen Krem'],
  'Rp 2.850.000', '68 × 74 × 80 cm', 'Pre-Order: 3–5 Minggu', '*Tersedia opsi custom warna & kain',
  'Kursi santai bersandaran rotan dengan lengkungan klasik era 60-an. Dikerjakan langsung di workshop Kerobokan, Bali.',
  '/images/chair.jpg', array['/images/chair.jpg', '/images/hero.jpg'],
  'Kursi Santai Padi berbahan kayu jati dengan sandaran rotan dan bantalan linen krem',
  '[{"key":"small","label":"Small","priceValue":2450000,"dimensi":"W: 62 cm | D: 68 cm | H: 76 cm"},{"key":"medium","label":"Medium","priceValue":2850000,"dimensi":"W: 68 cm | D: 74 cm | H: 80 cm"},{"key":"large","label":"Large","priceValue":3350000,"dimensi":"W: 76 cm | D: 80 cm | H: 84 cm"}]'::jsonb
),
(
  'sofa-linen-kapas', 'Sofa Linen Kapas', 'kursi', 'sofa', 'Sofa Linen', 'Kursi',
  'Linen & Kayu', 'Rangka kayu jati, busa lembut, pelapis kain linen putih krem',
  array['Rangka Kayu Jati', 'Busa Kepadatan Tinggi', 'Kain Linen Putih Krem'],
  'Rp 7.200.000', '165 × 82 × 75 cm', 'Pre-Order: 4–6 Minggu', '*Sarung bantal dapat dilepas & dicuci',
  'Sofa berproporsi rendah dengan bantalan linen krem lembut yang menghadirkan kesan tenang dan lapang.',
  '/images/sofa.jpg', array['/images/sofa.jpg', '/images/hero.jpg'],
  'Sofa Linen Kapas dua dudukan dengan rangka kayu jati dan bantal linen krem',
  '[{"key":"small","label":"Small","priceValue":5900000,"dimensi":"W: 140 cm | D: 78 cm | H: 75 cm"},{"key":"medium","label":"Medium","priceValue":7200000,"dimensi":"W: 165 cm | D: 82 cm | H: 75 cm"},{"key":"large","label":"Large","priceValue":8800000,"dimensi":"W: 200 cm | D: 86 cm | H: 76 cm"}]'::jsonb
),
(
  'meja-makan-lembah', 'Meja Makan Lembah', 'meja', 'meja-makan', 'Meja Makan', 'Meja',
  'Kayu Daur Ulang', 'Kayu jati daur ulang, finishing matte natural cream wash',
  array['Kayu Jati Daur Ulang', 'Finishing Matte Cream Wash'],
  'Rp 6.400.000', '180 × 90 × 76 cm', 'Pre-Order: 4–6 Minggu', '*Harga belum termasuk kursi',
  'Meja makan dengan permukaan kayu bertekstur lembut dan siluet hangat khas furnitur vintage Nusantara.',
  '/images/table.jpg', array['/images/table.jpg', '/images/hero.jpg'],
  'Meja Makan Lembah dari kayu jati vintage dengan perlengkapan makan keramik krem',
  '[{"key":"small","label":"Small","priceValue":5200000,"dimensi":"L: 150 cm | W: 85 cm | H: 75 cm"},{"key":"medium","label":"Medium","priceValue":6400000,"dimensi":"L: 180 cm | W: 90 cm | H: 76 cm"},{"key":"large","label":"Large","priceValue":7900000,"dimensi":"L: 220 cm | W: 100 cm | H: 76 cm"}]'::jsonb
),
(
  'meja-kopi-bulir', 'Meja Kopi Bulir', 'meja', 'meja-kopi', 'Meja Kopi', 'Meja',
  'Kayu Bubut', 'Kayu jati bubut halus, lilin lebah matte',
  array['Kayu Jati Solid', 'Finishing Lilin Lebah Matte'],
  'Rp 2.450.000', 'Ø 85 × 42 cm', 'Pre-Order: 2–4 Minggu', '*Dapat dipesan dalam ukuran custom',
  'Meja kopi bundar dengan detail kaki bubut klasik untuk ruang keluarga dan teras villa.',
  '/images/coffee-table.jpg', array['/images/coffee-table.jpg', '/images/hero.jpg'],
  'Meja Kopi Bulir bundar kayu jati di atas karpet goni krem',
  '[{"key":"small","label":"Small","priceValue":1950000,"dimensi":"Diameter: 65 cm | Height: 40 cm"},{"key":"medium","label":"Medium","priceValue":2450000,"dimensi":"Diameter: 85 cm | Height: 42 cm"},{"key":"large","label":"Large","priceValue":3100000,"dimensi":"Diameter: 105 cm | Height: 44 cm"}]'::jsonb
),
(
  'bufet-anyam-senja', 'Bufet Anyam Senja', 'lemari', 'bufet', 'Bufet Credenza', 'Lemari',
  'Kayu & Rotan', 'Kayu jati, pintu geser rotan cane, tarikan kuningan tua',
  array['Kayu Jati Pilihan', 'Pintu Anyaman Rotan', 'Tarikan Kuningan Tua'],
  'Rp 5.900.000', '150 × 45 × 78 cm', 'Pre-Order: 4–6 Minggu', '*Sekat rak dalam dapat disesuaikan',
  'Bufet credenza dengan dua pintu geser anyaman rotan yang menjaga sirkulasi udara tetap baik.',
  '/images/cabinet.jpg', array['/images/cabinet.jpg', '/images/hero.jpg'],
  'Bufet Anyam Senja berbahan kayu jati dengan pintu geser anyaman rotan dan kenop kuningan',
  '[{"key":"small","label":"Small","priceValue":4800000,"dimensi":"L: 120 cm | D: 42 cm | H: 76 cm"},{"key":"medium","label":"Medium","priceValue":5900000,"dimensi":"L: 150 cm | D: 45 cm | H: 78 cm"},{"key":"large","label":"Large","priceValue":7400000,"dimensi":"L: 190 cm | D: 48 cm | H: 80 cm"}]'::jsonb
),
(
  'lampu-ranting-lantai', 'Lampu Lantai Ranting', 'lampu', 'lampu-lantai', 'Lampu Lantai', 'Lampu',
  'Rotan & Benang', 'Anyaman rotan alami, rangka besi hitam doff, kabel kain',
  array['Anyaman Rotan Alami', 'Rangka Besi Finishing Doff', 'Kabel Kain Vintage'],
  'Rp 1.650.000', 'Ø 34 × T 145 cm', 'Pre-Order: 2–3 Minggu', '*Harga belum termasuk bohlam LED',
  'Lampu lantai berdiri berbahan anyaman rotan terbuka yang menyebarkan bayangan hangat.',
  '/images/decor.jpg', array['/images/decor.jpg', '/images/lamp-pendant.jpg'],
  'Lampu Lantai Ranting berbahan anyaman rotan vintage',
  '[{"key":"small","label":"Small","priceValue":1350000,"dimensi":"Diameter: 28 cm | Height: 120 cm"},{"key":"medium","label":"Medium","priceValue":1650000,"dimensi":"Diameter: 34 cm | Height: 145 cm"},{"key":"large","label":"Large","priceValue":2150000,"dimensi":"Diameter: 42 cm | Height: 170 cm"}]'::jsonb
),
(
  'lampu-meja-kemuning', 'Lampu Meja Kemuning', 'lampu', 'lampu-meja', 'Lampu Meja', 'Lampu',
  'Keramik & Linen', 'Keramik matte krem bintik alami, kap kain linen tipis',
  array['Keramik Matte Krem', 'Kap Kain Linen', 'Fitting Kuningan'],
  'Rp 920.000', 'Ø 26 × T 38 cm', 'Pre-Order: 2–3 Minggu', '*Harga belum termasuk bohlam LED',
  'Lampu meja untuk nakas atau meja sudut baca dengan cahaya lembut menembus kain linen krem.',
  '/images/decor.jpg', array['/images/decor.jpg', '/images/lamp-pendant.jpg'],
  'Lampu Meja Kemuning keramik krem dengan kap linen vintage',
  '[{"key":"small","label":"Small","priceValue":750000,"dimensi":"Diameter: 20 cm | Height: 30 cm"},{"key":"medium","label":"Medium","priceValue":920000,"dimensi":"Diameter: 26 cm | Height: 38 cm"},{"key":"large","label":"Large","priceValue":1180000,"dimensi":"Diameter: 32 cm | Height: 46 cm"}]'::jsonb
),
(
  'lampu-gantung-sawah', 'Lampu Gantung Sawah', 'lampu', 'lampu-gantung', 'Lampu Gantung', 'Lampu',
  'Rotan Anyam', 'Kap rotan anyam tangan, fitting kuningan antik, kabel linen',
  array['Rotan Anyam Tangan', 'Fitting Kuningan Antik', 'Kabel Kain Linen'],
  'Rp 1.150.000', 'Ø 45 × T 32 cm', 'Pre-Order: 2–4 Minggu', '*Tersedia juga material rotan sintetis',
  'Lampu gantung berdesain klasik untuk meja makan kayu, teras, maupun kafe dan villa.',
  '/images/lamp-pendant.jpg', array['/images/lamp-pendant.jpg', '/images/decor.jpg'],
  'Lampu Gantung Sawah dari anyaman rotan di ruang krem hangat',
  '[{"key":"small","label":"Small","priceValue":890000,"dimensi":"Diameter: 35 cm | Height: 26 cm"},{"key":"medium","label":"Medium","priceValue":1150000,"dimensi":"Diameter: 45 cm | Height: 32 cm"},{"key":"large","label":"Large","priceValue":1580000,"dimensi":"Diameter: 60 cm | Height: 42 cm"}]'::jsonb
),
(
  'lampu-dinding-senja', 'Lampu Dinding Senja', 'lampu', 'lampu-dinding', 'Lampu Dinding', 'Lampu',
  'Kuningan & Linen', 'Lengan kuningan tua, kap linen lipit (pleated) warna gading',
  array['Lengan Kuningan Tua', 'Kap Kain Linen Lipit'],
  'Rp 780.000', 'L 18 × T 28 × D 22 cm', 'Pre-Order: 2–3 Minggu', '*Harga belum termasuk bohlam LED',
  'Lampu dinding bergaya lawas dengan kap kain lipit klasik untuk koridor dan kamar tidur.',
  '/images/decor.jpg', array['/images/decor.jpg', '/images/lamp-pendant.jpg'],
  'Lampu Dinding Senja berbahan kuningan tua dengan kap linen lipit krem',
  '[{"key":"small","label":"Small","priceValue":650000,"dimensi":"W: 15 cm | D: 18 cm | H: 24 cm"},{"key":"medium","label":"Medium","priceValue":780000,"dimensi":"W: 18 cm | D: 22 cm | H: 28 cm"},{"key":"large","label":"Large","priceValue":960000,"dimensi":"W: 22 cm | D: 26 cm | H: 34 cm"}]'::jsonb
)
on conflict (id) do nothing;

-- 5. Seed Data Awal Inquiries
insert into public.inquiries (id, customer, phone, product, size, qty, note, status)
values
  ('INQ-104', 'Ayu Lestari (Villa Uma)', '6281234561122', 'Lampu Gantung Sawah', 'Large', 6, 'Custom synthetic rattan for outdoor dining area', 'pending'),
  ('INQ-103', 'Made Pratama', '6281337890044', 'Meja Makan Lembah', 'Large', 1, 'Natural matte finish, delivery to Canggu', 'quoted'),
  ('INQ-102', 'Nadia Wijaya', '6281799234411', 'Kursi Santai Padi', 'Medium', 4, 'Cream linen cushion for cafe corner', 'completed'),
  ('INQ-101', 'Tomás Herrera', '6281236281209', 'Sofa Linen Kapas', 'Large', 2, 'For Ubud boutique guesthouse lobby', 'quoted')
on conflict (id) do nothing;

-- 6. (Opsional) Bucket Supabase Storage untuk upload foto produk otomatis WebP
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Demo upload product images" on storage.objects;
create policy "Demo upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images');

-- 7. Tabel Kategori Dinamis (untuk tambah/ubah kategori & foto dari /admin)
create table if not exists public.categories (
  key text primary key,
  roman text not null default 'V',
  label text not null,
  subtitle text not null default '',
  description text not null default '',
  image text not null default '/images/decor.jpg',
  alt text not null default '',
  subcategories jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Admin demo manage categories" on public.categories;
create policy "Admin demo manage categories"
  on public.categories for all
  using (true)
  with check (true);

insert into public.categories (key, roman, label, subtitle, description, image, alt, subcategories)
values
  ('kursi', 'I', 'Kursi', 'Kursi santai & sofa linen', 'Koleksi kursi santai kayu, anyaman rotan, dan sofa berlapis kain linen krem.', '/images/chair.jpg', 'Kategori Kursi', '[{"key":"semua","label":"Semua Kursi"},{"key":"kursi-santai","label":"Kursi Santai"},{"key":"sofa","label":"Sofa Linen"}]'::jsonb),
  ('meja', 'II', 'Meja', 'Meja makan & meja kopi jati', 'Meja makan keluarga dan meja kopi bundar dari kayu pilihan.', '/images/table.jpg', 'Kategori Meja', '[{"key":"semua","label":"Semua Meja"},{"key":"meja-makan","label":"Meja Makan"},{"key":"meja-kopi","label":"Meja Kopi"}]'::jsonb),
  ('lemari', 'III', 'Lemari', 'Bufet & credenza anyaman rotan', 'Penyimpanan bernuansa lawas dengan pintu anyaman rotan.', '/images/cabinet.jpg', 'Kategori Lemari', '[{"key":"semua","label":"Semua Lemari"},{"key":"bufet","label":"Bufet Credenza"}]'::jsonb),
  ('lampu', 'IV', 'Lampu', 'Lampu lantai, meja, gantung & dinding', 'Lampu hias bernuansa hangat dari rotan, kain, dan benang.', '/images/decor.jpg', 'Kategori Lampu', '[{"key":"semua","label":"Semua Lampu"},{"key":"lampu-lantai","label":"Lampu Lantai"},{"key":"lampu-meja","label":"Lampu Meja"},{"key":"lampu-gantung","label":"Lampu Gantung"},{"key":"lampu-dinding","label":"Lampu Dinding"}]'::jsonb)
on conflict (key) do nothing;
