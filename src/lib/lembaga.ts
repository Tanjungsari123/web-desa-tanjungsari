import lembagaDummy from '../data/lembaga_desa.json';
import { jalankanQueryPublik } from './supabase';
import type { LembagaDesaItem, PengurusLembagaItem } from './types';

function bacaLembagaLokal(): LembagaDesaItem[] {
  if (!Array.isArray(lembagaDummy)) {
    throw new Error('Format data lembaga masyarakat tidak valid.');
  }

  return [...(lembagaDummy as LembagaDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}

/**
 * Mengambil daftar lembaga kemasyarakatan dan kelembagaan Desa Tanjungsari.
 */
export async function getLembagaDesa(): Promise<LembagaDesaItem[]> {
  return jalankanQueryPublik<LembagaDesaItem[]>(
    'lembaga_desa',
    async (client) => {
      const { data, error } = await client
        .from('lembaga_desa')
        .select(
          'id, singkatan, nama_lembaga, kategori, deskripsi, tugas_pokok, pengurus, jadwal_pelayanan, urutan',
        )
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        singkatan: String(baris.singkatan ?? ''),
        nama_lembaga: String(baris.nama_lembaga ?? ''),
        kategori: String(baris.kategori ?? ''),
        deskripsi: String(baris.deskripsi ?? ''),
        tugas_pokok: Array.isArray(baris.tugas_pokok)
          ? (baris.tugas_pokok as string[])
          : [],
        pengurus: Array.isArray(baris.pengurus)
          ? (baris.pengurus as PengurusLembagaItem[])
          : [],
        jadwal_pelayanan: String(baris.jadwal_pelayanan ?? ''),
        urutan: Number(baris.urutan ?? 1),
      }));
    },
    bacaLembagaLokal,
  );
}
