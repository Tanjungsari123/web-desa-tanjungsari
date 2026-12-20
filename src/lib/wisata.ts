import wisataDummy from '../data/wisata_desa.json';
import { jalankanQueryPublik } from './supabase';
import type { KategoriWisata, WisataDesaItem } from './types';

function bacaWisataLokal(): WisataDesaItem[] {
  if (!Array.isArray(wisataDummy)) {
    throw new Error('Format data wisata desa tidak valid.');
  }
  return [...(wisataDummy as WisataDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}

/**
 * Mengambil daftar potensi dan destinasi wisata Desa Tanjungsari yang berstatus aktif.
 */
export async function getDaftarWisata(): Promise<WisataDesaItem[]> {
  return jalankanQueryPublik<WisataDesaItem[]>(
    'wisata_aktif',
    async (client) => {
      const { data, error } = await client
        .from('wisata_desa')
        .select(
          'id, nama_destinasi, kategori, dusun, foto_url, ringkasan, deskripsi_lengkap, daya_tarik, fasilitas, jam_kunjung, tiket_masuk, id_titik_peta, sorotan_utama, urutan',
        )
        .eq('aktif', true)
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        nama_destinasi: String(baris.nama_destinasi ?? ''),
        kategori: baris.kategori as KategoriWisata,
        dusun: String(baris.dusun ?? ''),
        foto_url: baris.foto_url ? String(baris.foto_url) : null,
        ringkasan: String(baris.ringkasan ?? ''),
        deskripsi_lengkap: String(baris.deskripsi_lengkap ?? ''),
        daya_tarik: Array.isArray(baris.daya_tarik)
          ? (baris.daya_tarik as string[])
          : [],
        fasilitas: Array.isArray(baris.fasilitas)
          ? (baris.fasilitas as string[])
          : [],
        jam_kunjung: String(baris.jam_kunjung ?? ''),
        tiket_masuk: String(baris.tiket_masuk ?? ''),
        id_titik_peta: Number(baris.id_titik_peta ?? 1),
        sorotan_utama: Boolean(baris.sorotan_utama),
        urutan: Number(baris.urutan ?? 1),
      }));
    },
    bacaWisataLokal,
  );
}
