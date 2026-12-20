import beritaDummy from '../data/berita.json';
import { jalankanQueryPublik } from './supabase';
import type { BeritaItem } from './types';

function bacaBeritaTerbitLokal(batas?: number): BeritaItem[] {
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
 * Mengambil daftar berita/pengumuman yang berstatus terbit (`terbit = true`),
 * diurutkan dari yang paling baru.
 */
export async function getBeritaTerbit(batas?: number): Promise<BeritaItem[]> {
  const kunci = typeof batas === 'number' ? `berita_terbit:${batas}` : 'berita_terbit:semua';

  return jalankanQueryPublik<BeritaItem[]>(
    kunci,
    async (client) => {
      let query = client
        .from('berita')
        .select('id, judul, isi, gambar_url, terbit, dibuat_pada')
        .eq('terbit', true)
        .order('dibuat_pada', { ascending: false });

      if (typeof batas === 'number' && batas > 0) {
        query = query.limit(batas);
      }

      const { data, error } = await query;
      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((b) => ({
        id: Number(b.id),
        judul: String(b.judul ?? ''),
        isi: String(b.isi ?? ''),
        gambar_url: b.gambar_url ? String(b.gambar_url) : null,
        terbit: Boolean(b.terbit),
        dibuat_pada: String(b.dibuat_pada ?? ''),
      }));
    },
    () => bacaBeritaTerbitLokal(batas),
  );
}

/**
 * Mengambil satu berita yang berstatus terbit berdasarkan ID.
 * Mengembalikan `null` bila berita tidak ditemukan atau masih berupa draf.
 */
export async function getBeritaById(id: number): Promise<BeritaItem | null> {
  if (!Number.isFinite(id) || id <= 0) {
    return null;
  }

  return jalankanQueryPublik<BeritaItem | null>(
    `berita_detail:${id}`,
    async (client) => {
      const { data, error } = await client
        .from('berita')
        .select('id, judul, isi, gambar_url, terbit, dibuat_pada')
        .eq('id', id)
        .eq('terbit', true)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }
      if (!data) {
        return null;
      }

      return {
        id: Number(data.id),
        judul: String(data.judul ?? ''),
        isi: String(data.isi ?? ''),
        gambar_url: data.gambar_url ? String(data.gambar_url) : null,
        terbit: Boolean(data.terbit),
        dibuat_pada: String(data.dibuat_pada ?? ''),
      };
    },
    () => bacaBeritaTerbitLokal().find((item) => item.id === id) ?? null,
  );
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
