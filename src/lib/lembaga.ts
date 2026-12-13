import lembagaDummy from '../data/lembaga_desa.json';
import type { LembagaDesaItem } from './types';

/**
 * Mengambil daftar lembaga kemasyarakatan dan kelembagaan Desa Tanjungsari.
 * Pada Tahap 8, isi fungsi ini akan membaca tabel `lembaga_desa` di Supabase.
 */
export async function getLembagaDesa(): Promise<LembagaDesaItem[]> {
  if (!Array.isArray(lembagaDummy)) {
    throw new Error('Format data lembaga masyarakat tidak valid.');
  }

  return [...(lembagaDummy as LembagaDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}
