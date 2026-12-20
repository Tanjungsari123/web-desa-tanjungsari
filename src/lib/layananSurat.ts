import layananSuratDummy from '../data/layanan_surat.json';
import { jalankanQueryPublik } from './supabase';
import type { LayananSuratItem } from './types';

function bacaLayananSuratLokal(): LayananSuratItem[] {
  if (!Array.isArray(layananSuratDummy)) {
    throw new Error('Format data layanan surat tidak valid.');
  }

  return [...(layananSuratDummy as LayananSuratItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}

/**
 * Mengambil daftar layanan surat beserta berkas persyaratannya.
 */
export async function getLayananSurat(): Promise<LayananSuratItem[]> {
  return jalankanQueryPublik<LayananSuratItem[]>(
    'layanan_surat',
    async (client) => {
      const { data, error } = await client
        .from('layanan_surat')
        .select('id, nama_surat, deskripsi, persyaratan, catatan, urutan')
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        nama_surat: String(baris.nama_surat ?? ''),
        deskripsi: String(baris.deskripsi ?? ''),
        persyaratan: Array.isArray(baris.persyaratan)
          ? (baris.persyaratan as string[])
          : [],
        catatan: baris.catatan ? String(baris.catatan) : undefined,
        urutan: Number(baris.urutan ?? 1),
      }));
    },
    bacaLayananSuratLokal,
  );
}
