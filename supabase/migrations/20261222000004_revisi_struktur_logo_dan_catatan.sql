-- ============================================================================
-- MIGRASI 04: FOTO STRUKTUR CETAK, LOGO LEMBAGA MASYARAKAT, & PEMBERSIHAN SIMULASI
-- Aman dijalankan berulang kali (idempoten) di Supabase SQL Editor.
-- ============================================================================

-- 1. Tambah kolom foto bagan struktur cetak pada info_desa
alter table public.info_desa
  add column if not exists foto_bagan_struktur_url text;

-- 2. Tambah kolom logo lembaga pada lembaga_desa
alter table public.lembaga_desa
  add column if not exists logo_url text;

-- 3. Izinkan subfolder 'lembaga' pada bucket Storage media-desa
drop policy if exists "Admin mengunggah foto media-desa" on storage.objects;
create policy "Admin mengunggah foto media-desa"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'media-desa'
    and public.is_admin()
    and (storage.foldername(name))[1] in (
      'berita',
      'umkm',
      'wisata',
      'perangkat',
      'lembaga',
      'identitas'
    )
  );

-- 4. Bersihkan catatan kaki simulasi lama & sembunyikan pita contoh secara default
update public.info_desa
set tampilkan_pita_contoh = false
where id = 1;

update public.profil_desa
set catatan_wilayah = ''
where id = 1
  and catatan_wilayah ilike '%simulasi terukur%';

update public.statistik_desa
set keterangan = 'Rekapitulasi data agregat kependudukan Pemerintah Desa Tanjungsari.'
where id = 1
  and keterangan ilike '%simulasi sementara%';

update public.titik_peta
set keterangan_lokasi = 'Pusat Pemerintahan Desa Tanjungsari'
where keterangan_lokasi ilike '%simulasi%';

update public.umkm
set kisaran_harga = replace(kisaran_harga, ' (contoh)', '')
where kisaran_harga like '% (contoh)%';
