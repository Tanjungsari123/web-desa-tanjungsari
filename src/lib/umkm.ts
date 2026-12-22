import umkmDummy from '../data/umkm.json';
import { jalankanQueryPublik } from './supabase';
import type { KategoriUmkm, UmkmItem } from './types';

export const DAFTAR_KATEGORI_UMKM: KategoriUmkm[] = [
  'Kuliner & Olahan Pangan',
  'Kerajinan & Anyaman',
  'Hasil Pertanian',
];

function bacaUmkmLokal(): UmkmItem[] {
  if (!Array.isArray(umkmDummy)) {
    throw new Error('Format data UMKM desa tidak valid.');
  }
  return [...(umkmDummy as UmkmItem[])].sort((a, b) => a.urutan - b.urutan);
}

/**
 * Mengambil daftar produk UMKM unggulan warga Desa Tanjungsari yang berstatus aktif.
 */
export async function getDaftarUmkm(): Promise<UmkmItem[]> {
  return jalankanQueryPublik<UmkmItem[]>(
    'umkm_aktif',
    async (client) => {
      const { data, error } = await client
        .from('umkm')
        .select(
          'id, nama_produk, kategori, kisaran_harga, pelaku_usaha, dusun, nomor_whatsapp, foto_url, ringkasan, deskripsi_lengkap, keunggulan, id_titik_peta, urutan',
        )
        .eq('aktif', true)
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        nama_produk: String(baris.nama_produk ?? ''),
        kategori: baris.kategori as KategoriUmkm,
        kisaran_harga: String(baris.kisaran_harga ?? '').replace(
          /\s*\(contoh\)/gi,
          '',
        ),
        pelaku_usaha: String(baris.pelaku_usaha ?? ''),
        dusun: String(baris.dusun ?? ''),
        nomor_whatsapp: String(baris.nomor_whatsapp ?? ''),
        foto_url: baris.foto_url ? String(baris.foto_url) : null,
        ringkasan: String(baris.ringkasan ?? ''),
        deskripsi_lengkap: String(baris.deskripsi_lengkap ?? ''),
        keunggulan: Array.isArray(baris.keunggulan)
          ? (baris.keunggulan as string[])
          : [],
        id_titik_peta:
          baris.id_titik_peta !== null && baris.id_titik_peta !== undefined
            ? Number(baris.id_titik_peta)
            : null,
        urutan: Number(baris.urutan ?? 1),
      }));
    },
    bacaUmkmLokal,
  );
}
