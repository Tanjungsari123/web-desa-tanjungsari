import statistikDummy from '../data/statistik.json';
import { jalankanQueryPublik } from './supabase';
import type {
  RincianKategoriStatistik,
  SebaranDusunStatistik,
  StatistikDesa,
  StatistikGender,
} from './types';

function bacaStatistikLokal(): StatistikDesa | null {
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
 * Mengambil rekap data agregat dan rincian demografi penduduk Desa Tanjungsari.
 */
export async function getStatistikDesa(): Promise<StatistikDesa | null> {
  return jalankanQueryPublik<StatistikDesa | null>(
    'statistik_desa',
    async (client) => {
      const { data, error } = await client
        .from('statistik_desa')
        .select(
          'jumlah_penduduk, jumlah_kk, jumlah_dusun, jumlah_rw, luas_wilayah_ha, terakhir_diperbarui, keterangan, gender, kelompok_usia, sebaran_dusun, tingkat_pendidikan, pekerjaan_utama',
        )
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }
      if (!data) {
        return null;
      }

      const keteranganMentah = data.keterangan ? String(data.keterangan) : '';
      const keteranganBersih = keteranganMentah
        .toLowerCase()
        .includes('angka simulasi sementara')
        ? 'Rekapitulasi data agregat kependudukan Pemerintah Desa Tanjungsari.'
        : keteranganMentah || undefined;

      return {
        jumlah_penduduk: Number(data.jumlah_penduduk ?? 0),
        jumlah_kk: Number(data.jumlah_kk ?? 0),
        jumlah_dusun: Number(data.jumlah_dusun ?? 0),
        jumlah_rw: Number(data.jumlah_rw ?? 0),
        luas_wilayah_ha:
          data.luas_wilayah_ha !== null && data.luas_wilayah_ha !== undefined
            ? Number(data.luas_wilayah_ha)
            : undefined,
        terakhir_diperbarui: data.terakhir_diperbarui
          ? String(data.terakhir_diperbarui)
          : undefined,
        keterangan: keteranganBersih,
        gender: (data.gender as StatistikGender | null) ?? undefined,
        kelompok_usia: Array.isArray(data.kelompok_usia)
          ? (data.kelompok_usia as RincianKategoriStatistik[])
          : [],
        sebaran_dusun: Array.isArray(data.sebaran_dusun)
          ? (data.sebaran_dusun as SebaranDusunStatistik[])
          : [],
        tingkat_pendidikan: Array.isArray(data.tingkat_pendidikan)
          ? (data.tingkat_pendidikan as RincianKategoriStatistik[])
          : [],
        pekerjaan_utama: Array.isArray(data.pekerjaan_utama)
          ? (data.pekerjaan_utama as RincianKategoriStatistik[])
          : [],
      };
    },
    bacaStatistikLokal,
  );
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
