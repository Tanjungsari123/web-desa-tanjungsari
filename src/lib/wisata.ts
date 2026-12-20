import wisataDummy from '../data/wisata_desa.json';
import type { WisataDesaItem } from './types';

/**
 * Mengambil daftar potensi dan destinasi wisata Desa Tanjungsari.
 * Pada Tahap 8, isi fungsi ini akan membaca tabel `wisata_desa` di Supabase.
 */
export async function getDaftarWisata(): Promise<WisataDesaItem[]> {
  if (!Array.isArray(wisataDummy)) {
    throw new Error('Format data wisata desa tidak valid.');
  }

  return [...(wisataDummy as WisataDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}
