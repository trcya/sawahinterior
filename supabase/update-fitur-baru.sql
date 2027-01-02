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
