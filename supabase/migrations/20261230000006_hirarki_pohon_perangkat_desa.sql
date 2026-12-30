-- ============================================================================
-- MIGRASI 06: HIRARKI POHON DINAMIS (parent_id) PADA TABEL perangkat_desa
-- Mendukung penambahan akar baru, sub-cabang bertingkat bebas, pemindahan
-- induk/atasan dari Panel Admin, serta sinkronisasi bagan publik.
--
-- Aman dijalankan berulang kali (idempoten) di Supabase SQL Editor.
-- ============================================================================

-- 1. Tambah kolom parent_id merujuk ke id perangkat_desa sendiri
alter table public.perangkat_desa
  add column if not exists parent_id bigint
  references public.perangkat_desa(id) on delete set null;

-- 2. Indeks untuk mempercepat pembacaan hirarki per induk & urutan
create index if not exists idx_perangkat_desa_parent_urutan
  on public.perangkat_desa (parent_id, urutan asc);

-- 3. Cegah sebuah node menunjuk dirinya sendiri sebagai induk
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'chk_perangkat_desa_bukan_induk_sendiri'
      and conrelid = 'public.perangkat_desa'::regclass
  ) then
    alter table public.perangkat_desa
      add constraint chk_perangkat_desa_bukan_induk_sendiri
      check (parent_id is null or parent_id <> id);
  end if;
end;
$$;

-- 4. Backfill nilai awal parent_id HANYA jika belum ada satu pun relasi parent_id
--    (agar aman dijalankan ulang tanpa menimpa susunan kustom admin)
do $$
declare
  v_sudah_terisi boolean;
  v_id_kades bigint;
  v_id_sekdes bigint;
begin
  select exists (
    select 1
    from public.perangkat_desa
    where parent_id is not null
  ) into v_sudah_terisi;

  if v_sudah_terisi then
    return;
  end if;

  select id into v_id_kades
  from public.perangkat_desa
  where kategori_jabatan = 'kepala_desa'
  order by urutan asc, id asc
  limit 1;

  select id into v_id_sekdes
  from public.perangkat_desa
  where kategori_jabatan = 'sekretariat'
    and jabatan ilike '%sekretaris%'
  order by urutan asc, id asc
  limit 1;

  if v_id_kades is not null then
    update public.perangkat_desa
    set parent_id = null
    where id = v_id_kades;

    if v_id_sekdes is not null then
      update public.perangkat_desa
      set parent_id = v_id_kades
      where id = v_id_sekdes
        and id <> v_id_kades;
    end if;

    update public.perangkat_desa
    set parent_id = v_id_kades
    where kategori_jabatan in ('pelaksana_teknis', 'kewilayahan')
      and id <> v_id_kades;
  end if;

  if coalesce(v_id_sekdes, v_id_kades) is not null then
    update public.perangkat_desa
    set parent_id = coalesce(v_id_sekdes, v_id_kades)
    where kategori_jabatan = 'sekretariat'
      and id is distinct from v_id_sekdes
      and id is distinct from v_id_kades;
  end if;
end;
$$;
