import beritaDummy from '../data/berita.json';
import type { BeritaItem } from './types';

/**
 * Mengambil daftar berita/pengumuman yang berstatus terbit,
 * diurutkan dari yang paling baru.
 * Pada Tahap 4, isi fungsi ini akan diganti dengan query ke Supabase.
 */
export async function getBeritaTerbit(batas?: number): Promise<BeritaItem[]> {
  if (!Array.isArray(beritaDummy)) {
    throw new Error('Format data berita tidak valid.');
  }

  const daftarTerbit = (beritaDummy as BeritaItem[])
    .filter((item) => item.terbit)
    .sort(
      (a, b) =>
        new Date(b.dibuat_pada).getTime() - new Date(a.dibuat_pada).getTime(),
    );

  if (typeof batas === 'number' && batas > 0) {
    return daftarTerbit.slice(0, batas);
  }

  return daftarTerbit;
}

/**
 * Memformat tanggal ISO menjadi format bahasa Indonesia yang mudah dibaca,
 * misalnya: "10 Desember 2026".
 */
export function formatTanggalIndonesia(isoDate: string): string {
  const tanggal = new Date(isoDate);
  if (Number.isNaN(tanggal.getTime())) {
    return '[Tanggal tidak tersedia]';
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(tanggal);
}
