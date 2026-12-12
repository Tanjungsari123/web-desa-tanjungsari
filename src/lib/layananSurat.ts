import layananSuratDummy from '../data/layanan_surat.json';
import type { LayananSuratItem } from './types';

/**
 * Mengambil daftar layanan surat beserta berkas persyaratannya.
 * Pada Tahap 4, isi fungsi ini akan membaca tabel `layanan_surat` di Supabase.
 */
export async function getLayananSurat(): Promise<LayananSuratItem[]> {
  if (!Array.isArray(layananSuratDummy)) {
    throw new Error('Format data layanan surat tidak valid.');
  }

  return [...(layananSuratDummy as LayananSuratItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}
