import umkmDummy from '../data/umkm.json';
import type { KategoriUmkm, UmkmItem } from './types';

export const DAFTAR_KATEGORI_UMKM: KategoriUmkm[] = [
  'Kuliner & Olahan Pangan',
  'Kerajinan & Anyaman',
  'Hasil Pertanian',
];

/**
 * Mengambil daftar produk UMKM unggulan warga Desa Tanjungsari.
 * Pada Tahap 8, isi fungsi ini akan membaca tabel `umkm` di Supabase.
 */
export async function getDaftarUmkm(): Promise<UmkmItem[]> {
  if (!Array.isArray(umkmDummy)) {
    throw new Error('Format data UMKM desa tidak valid.');
  }

  return [...(umkmDummy as UmkmItem[])].sort((a, b) => a.urutan - b.urutan);
}
