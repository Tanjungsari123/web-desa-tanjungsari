-- ============================================================================
-- MIGRASI 03: HAK AKSES TABEL & SEQUENCE POSTGRES (GRANT PERTAHANAN BERLAPIS)
-- Memastikan role `anon` hanya memiliki hak SELECT pada 10 tabel konten publik
-- (tanpa akses sama sekali ke tabel `admins` dan tanpa hak tulis), sementara
-- role `authenticated` memiliki hak tabel & sequence yang tetap disaring penuh
-- oleh kebijakan RLS `public.is_admin()`.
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
