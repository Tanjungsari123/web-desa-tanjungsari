-- ============================================================================
-- MIGRASI 01: SKEMA DATABASE, BUCKET STORAGE, & KEBIJAKAN RLS KETAT
-- Website Resmi Desa Tanjungsari, Kec. Sukaresik, Kab. Tasikmalaya
--
-- Prinsip Keamanan:
-- 1. Tidak menyimpan data pribadi individu warga (tanpa NIK, No KK, alamat rumah pribadi).
-- 2. RLS aktif di SELURUH tabel publik dan bucket Storage.
-- 3. Pengunjung anonim (anon) hanya bisa SELECT konten publik/terbit.
-- 4. Operasi tulis (INSERT, UPDATE, DELETE) dan pembacaan draf hanya untuk
--    akun terautentikasi yang terdaftar di tabel `public.admins` lewat `public.is_admin()`.
-- ============================================================================

-- 1. Fungsi pemicu pembaruan kolom `updated_at` otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2. Tabel Daftar Admin Resmi Perangkat Desa
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nama text not null default 'Admin Perangkat Desa',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.admins enable row level security;

-- Fungsi pemeriksa status admin (SECURITY DEFINER agar kebijakan RLS tabel lain
-- dapat memeriksa keanggotaan admin secara aman tanpa membuka tabel admins ke publik)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "Admin dapat melihat daftar admin" on public.admins;
create policy "Admin dapat melihat daftar admin"
  on public.admins
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Hanya admin yang dapat menambah admin" on public.admins;
create policy "Hanya admin yang dapat menambah admin"
  on public.admins
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Hanya admin yang dapat mengubah admin" on public.admins;
create policy "Hanya admin yang dapat mengubah admin"
  on public.admins
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Hanya admin yang dapat menghapus admin" on public.admins;
create policy "Hanya admin yang dapat menghapus admin"
  on public.admins
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 3. Tabel Pengaturan & Informasi Kantor Desa (1 baris tunggal id = 1)
-- ============================================================================
create table if not exists public.info_desa (
  id smallint primary key default 1 check (id = 1),
  nama_desa text not null default 'Desa Tanjungsari',
  kecamatan text not null default 'Kecamatan Sukaresik',
  kabupaten text not null default 'Kabupaten Tasikmalaya',
  deskripsi_hero text not null,
  foto_hero_url text,
  alamat_kantor text not null,
  jam_pelayanan text not null,
  nomor_whatsapp text not null,
  peta_embed_url text,
  terakhir_diperbarui text not null default '[TANGGAL]',
  tampilkan_pita_contoh boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_info_desa_updated_at on public.info_desa;
create trigger trg_info_desa_updated_at
  before update on public.info_desa
  for each row execute function public.set_updated_at();

alter table public.info_desa enable row level security;

drop policy if exists "Publik dapat membaca info desa" on public.info_desa;
create policy "Publik dapat membaca info desa"
  on public.info_desa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola info desa" on public.info_desa;
create policy "Admin mengelola info desa"
  on public.info_desa
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. Tabel Profil Desa (Sejarah, Visi, Misi, & Data Geografi Administratif)
-- ============================================================================
create table if not exists public.profil_desa (
  id smallint primary key default 1 check (id = 1),
  sejarah jsonb not null default '[]'::jsonb,
  visi text not null,
  misi jsonb not null default '[]'::jsonb,
  luas_hektare numeric(8, 2) not null default 316.19,
  ketinggian_mdpl integer not null default 500,
  catatan_wilayah text not null default '',
  batas_administratif jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profil_desa_updated_at on public.profil_desa;
create trigger trg_profil_desa_updated_at
  before update on public.profil_desa
  for each row execute function public.set_updated_at();

alter table public.profil_desa enable row level security;

drop policy if exists "Publik dapat membaca profil desa" on public.profil_desa;
create policy "Publik dapat membaca profil desa"
  on public.profil_desa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola profil desa" on public.profil_desa;
create policy "Admin mengelola profil desa"
  on public.profil_desa
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 5. Tabel Berita & Pengumuman Warga (Mendukung Draf vs Terbit)
-- ============================================================================
create table if not exists public.berita (
  id bigint generated by default as identity primary key,
  judul text not null check (char_length(trim(judul)) > 0),
  isi text not null check (char_length(trim(isi)) > 0),
  gambar_url text,
  terbit boolean not null default false,
  dibuat_pada timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_berita_terbit_tanggal
  on public.berita (terbit, dibuat_pada desc);

drop trigger if exists trg_berita_updated_at on public.berita;
create trigger trg_berita_updated_at
  before update on public.berita
  for each row execute function public.set_updated_at();

alter table public.berita enable row level security;

-- Pengunjung publik HANYA boleh melihat baris yang `terbit = true`,
-- sedangkan admin resmi boleh melihat seluruh baris termasuk draf (`terbit = false`).
drop policy if exists "Publik hanya membaca berita terbit" on public.berita;
create policy "Publik hanya membaca berita terbit"
  on public.berita
  for select
  to anon, authenticated
  using (terbit = true or public.is_admin());

drop policy if exists "Admin menambah berita" on public.berita;
create policy "Admin menambah berita"
  on public.berita
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin mengubah berita" on public.berita;
create policy "Admin mengubah berita"
  on public.berita
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin menghapus berita" on public.berita;
create policy "Admin menghapus berita"
  on public.berita
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 6. Tabel Statistik & Demografi Agregat Desa (1 baris tunggal id = 1)
-- ============================================================================
create table if not exists public.statistik_desa (
  id smallint primary key default 1 check (id = 1),
  jumlah_penduduk integer not null default 0 check (jumlah_penduduk >= 0),
  jumlah_kk integer not null default 0 check (jumlah_kk >= 0),
  jumlah_dusun integer not null default 0 check (jumlah_dusun >= 0),
  jumlah_rw integer not null default 0 check (jumlah_rw >= 0),
  luas_wilayah_ha numeric(8, 2) not null default 316.19,
  terakhir_diperbarui text,
  keterangan text,
  gender jsonb not null default '{"laki_laki": 0, "perempuan": 0}'::jsonb,
  kelompok_usia jsonb not null default '[]'::jsonb,
  sebaran_dusun jsonb not null default '[]'::jsonb,
  tingkat_pendidikan jsonb not null default '[]'::jsonb,
  pekerjaan_utama jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_statistik_desa_updated_at on public.statistik_desa;
create trigger trg_statistik_desa_updated_at
  before update on public.statistik_desa
  for each row execute function public.set_updated_at();

alter table public.statistik_desa enable row level security;

drop policy if exists "Publik dapat membaca statistik agregat desa" on public.statistik_desa;
create policy "Publik dapat membaca statistik agregat desa"
  on public.statistik_desa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola statistik desa" on public.statistik_desa;
create policy "Admin mengelola statistik desa"
  on public.statistik_desa
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 7. Tabel Perangkat Desa (Bagan Pohon Struktur Organisasi & Tupoksi)
-- ============================================================================
create table if not exists public.perangkat_desa (
  id bigint generated by default as identity primary key,
  nama text not null,
  jabatan text not null,
  kategori_jabatan text not null check (
    kategori_jabatan in ('kepala_desa', 'sekretariat', 'pelaksana_teknis', 'kewilayahan')
  ),
  masa_jabatan text not null default '',
  tupoksi jsonb not null default '[]'::jsonb,
  urutan integer not null default 1,
  foto_url text,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_perangkat_desa_urutan
  on public.perangkat_desa (urutan asc);

drop trigger if exists trg_perangkat_desa_updated_at on public.perangkat_desa;
create trigger trg_perangkat_desa_updated_at
  before update on public.perangkat_desa
  for each row execute function public.set_updated_at();

alter table public.perangkat_desa enable row level security;

drop policy if exists "Publik dapat membaca perangkat desa" on public.perangkat_desa;
create policy "Publik dapat membaca perangkat desa"
  on public.perangkat_desa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola perangkat desa" on public.perangkat_desa;
create policy "Admin mengelola perangkat desa"
  on public.perangkat_desa
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 8. Tabel Lembaga Masyarakat Desa (BPD, LPM, TP-PKK, Karang Taruna, BUMDes, Posyandu)
-- ============================================================================
create table if not exists public.lembaga_desa (
  id bigint generated by default as identity primary key,
  singkatan text not null,
  nama_lembaga text not null,
  kategori text not null,
  deskripsi text not null,
  tugas_pokok jsonb not null default '[]'::jsonb,
  pengurus jsonb not null default '[]'::jsonb,
  jadwal_pelayanan text not null default '',
  urutan integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_lembaga_desa_urutan
  on public.lembaga_desa (urutan asc);

drop trigger if exists trg_lembaga_desa_updated_at on public.lembaga_desa;
create trigger trg_lembaga_desa_updated_at
  before update on public.lembaga_desa
  for each row execute function public.set_updated_at();

alter table public.lembaga_desa enable row level security;

drop policy if exists "Publik dapat membaca lembaga desa" on public.lembaga_desa;
create policy "Publik dapat membaca lembaga desa"
  on public.lembaga_desa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola lembaga desa" on public.lembaga_desa;
create policy "Admin mengelola lembaga desa"
  on public.lembaga_desa
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 9. Tabel Layanan Surat Warga
-- ============================================================================
create table if not exists public.layanan_surat (
  id bigint generated by default as identity primary key,
  nama_surat text not null,
  deskripsi text not null,
  persyaratan jsonb not null default '[]'::jsonb,
  catatan text,
  urutan integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_layanan_surat_urutan
  on public.layanan_surat (urutan asc);

drop trigger if exists trg_layanan_surat_updated_at on public.layanan_surat;
create trigger trg_layanan_surat_updated_at
  before update on public.layanan_surat
  for each row execute function public.set_updated_at();

alter table public.layanan_surat enable row level security;

drop policy if exists "Publik dapat membaca layanan surat" on public.layanan_surat;
create policy "Publik dapat membaca layanan surat"
  on public.layanan_surat
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola layanan surat" on public.layanan_surat;
create policy "Admin mengelola layanan surat"
  on public.layanan_surat
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 10. Tabel Titik Lokasi Penting pada Peta Wilayah Desa
--     (Poligon batas desa tetap dibaca dari file GeoJSON statis)
-- ============================================================================
create table if not exists public.titik_peta (
  id bigint generated by default as identity primary key,
  nama text not null,
  kategori text not null check (
    kategori in ('pemerintahan', 'dusun', 'fasilitas', 'umkm', 'wisata')
  ),
  dusun text not null,
  lat double precision not null,
  lng double precision not null,
  deskripsi text not null,
  keterangan_lokasi text not null default '',
  urutan integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_titik_peta_urutan
  on public.titik_peta (urutan asc);

drop trigger if exists trg_titik_peta_updated_at on public.titik_peta;
create trigger trg_titik_peta_updated_at
  before update on public.titik_peta
  for each row execute function public.set_updated_at();

alter table public.titik_peta enable row level security;

drop policy if exists "Publik dapat membaca titik peta desa" on public.titik_peta;
create policy "Publik dapat membaca titik peta desa"
  on public.titik_peta
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin mengelola titik peta desa" on public.titik_peta;
create policy "Admin mengelola titik peta desa"
  on public.titik_peta
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 11. Tabel Katalog UMKM Unggulan Warga
-- ============================================================================
create table if not exists public.umkm (
  id bigint generated by default as identity primary key,
  nama_produk text not null,
  kategori text not null check (
    kategori in ('Kuliner & Olahan Pangan', 'Kerajinan & Anyaman', 'Hasil Pertanian')
  ),
  kisaran_harga text not null,
  pelaku_usaha text not null,
  dusun text not null,
  nomor_whatsapp text not null default '',
  foto_url text,
  ringkasan text not null,
  deskripsi_lengkap text not null,
  keunggulan jsonb not null default '[]'::jsonb,
  id_titik_peta bigint references public.titik_peta(id) on delete set null,
  aktif boolean not null default true,
  urutan integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_umkm_aktif_urutan
  on public.umkm (aktif, urutan asc);

drop trigger if exists trg_umkm_updated_at on public.umkm;
create trigger trg_umkm_updated_at
  before update on public.umkm
  for each row execute function public.set_updated_at();

alter table public.umkm enable row level security;

drop policy if exists "Publik hanya membaca UMKM aktif" on public.umkm;
create policy "Publik hanya membaca UMKM aktif"
  on public.umkm
  for select
  to anon, authenticated
  using (aktif = true or public.is_admin());

drop policy if exists "Admin menambah UMKM" on public.umkm;
create policy "Admin menambah UMKM"
  on public.umkm
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin mengubah UMKM" on public.umkm;
create policy "Admin mengubah UMKM"
  on public.umkm
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin menghapus UMKM" on public.umkm;
create policy "Admin menghapus UMKM"
  on public.umkm
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 12. Tabel Potensi & Destinasi Wisata Desa
-- ============================================================================
create table if not exists public.wisata_desa (
  id bigint generated by default as identity primary key,
  nama_destinasi text not null,
  kategori text not null check (
    kategori in ('Agrowisata', 'Wisata Alam', 'Budaya & Edukasi')
  ),
  dusun text not null,
  foto_url text,
  ringkasan text not null,
  deskripsi_lengkap text not null,
  daya_tarik jsonb not null default '[]'::jsonb,
  fasilitas jsonb not null default '[]'::jsonb,
  jam_kunjung text not null,
  tiket_masuk text not null,
  id_titik_peta bigint references public.titik_peta(id) on delete set null,
  sorotan_utama boolean not null default false,
  aktif boolean not null default true,
  urutan integer not null default 1,
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_wisata_aktif_urutan
  on public.wisata_desa (aktif, urutan asc);

drop trigger if exists trg_wisata_desa_updated_at on public.wisata_desa;
create trigger trg_wisata_desa_updated_at
  before update on public.wisata_desa
  for each row execute function public.set_updated_at();

alter table public.wisata_desa enable row level security;

drop policy if exists "Publik hanya membaca wisata aktif" on public.wisata_desa;
create policy "Publik hanya membaca wisata aktif"
  on public.wisata_desa
  for select
  to anon, authenticated
  using (aktif = true or public.is_admin());

drop policy if exists "Admin menambah wisata" on public.wisata_desa;
create policy "Admin menambah wisata"
  on public.wisata_desa
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin mengubah wisata" on public.wisata_desa;
create policy "Admin mengubah wisata"
  on public.wisata_desa
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin menghapus wisata" on public.wisata_desa;
create policy "Admin menghapus wisata"
  on public.wisata_desa
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 13. Bucket Supabase Storage Terpusat `media-desa`
--     Subfolder: berita/, umkm/, wisata/, perangkat/, identitas/
--     Batas server: maks 2 MB (2.097.152 byte), hanya WebP/JPEG/PNG (tanpa SVG)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media-desa',
  'media-desa',
  true,
  2097152,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Publik dapat melihat foto media-desa" on storage.objects;
create policy "Publik dapat melihat foto media-desa"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media-desa');

drop policy if exists "Admin mengunggah foto media-desa" on storage.objects;
create policy "Admin mengunggah foto media-desa"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'media-desa'
    and public.is_admin()
    and (storage.foldername(name))[1] in ('berita', 'umkm', 'wisata', 'perangkat', 'identitas')
  );

drop policy if exists "Admin memperbarui foto media-desa" on storage.objects;
create policy "Admin memperbarui foto media-desa"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media-desa' and public.is_admin())
  with check (bucket_id = 'media-desa' and public.is_admin());

drop policy if exists "Admin menghapus foto media-desa" on storage.objects;
create policy "Admin menghapus foto media-desa"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media-desa' and public.is_admin());

-- ============================================================================
-- 14. Hak Akses Tabel & Sequence Postgres (Pertahanan Berlapis bersama RLS)
-- ============================================================================
grant usage on schema public to anon, authenticated;

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

grant select on
  public.info_desa,
  public.profil_desa,
  public.berita,
  public.statistik_desa,
  public.perangkat_desa,
  public.lembaga_desa,
  public.layanan_surat,
  public.titik_peta,
  public.umkm,
  public.wisata_desa
to anon, authenticated;

grant select, insert, update, delete on
  public.admins,
  public.info_desa,
  public.profil_desa,
  public.berita,
  public.statistik_desa,
  public.perangkat_desa,
  public.lembaga_desa,
  public.layanan_surat,
  public.titik_peta,
  public.umkm,
  public.wisata_desa
to authenticated;

grant usage, select on all sequences in schema public to authenticated;
