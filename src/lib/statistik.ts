import statistikDummy from '../data/statistik.json';
import type { StatistikDesa } from './types';

/**
 * Mengambil rekap data agregat penduduk Desa Tanjungsari.
 * Pada Tahap 4, isi fungsi ini akan diganti dengan query ke Supabase.
 */
export async function getStatistikDesa(): Promise<StatistikDesa | null> {
  if (!statistikDummy || typeof statistikDummy !== 'object') {
    return null;
  }

  const data = statistikDummy as StatistikDesa;
  const angkaValid =
    typeof data.jumlah_penduduk === 'number' &&
    typeof data.jumlah_kk === 'number' &&
    typeof data.jumlah_dusun === 'number' &&
    typeof data.jumlah_rw === 'number';

  if (!angkaValid) {
    throw new Error('Data statistik desa belum lengkap atau tidak valid.');
  }

  return data;
}
