import statistikDummy from '../data/statistik.json';
import type { StatistikDesa } from './types';

/**
 * Mengambil rekap data agregat dan rincian demografi penduduk Desa Tanjungsari.
 * Pada Tahap 8, isi fungsi ini akan diganti dengan query ke tabel `statistik_desa` di Supabase.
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

/**
 * Menghitung persentase satu desimal (format Indonesia, contoh "50,6%").
 */
export function hitungPersen(nilai: number, total: number): string {
  if (total <= 0 || nilai <= 0) {
    return '0%';
  }
  const persen = (nilai / total) * 100;
  return `${persen.toLocaleString('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}
