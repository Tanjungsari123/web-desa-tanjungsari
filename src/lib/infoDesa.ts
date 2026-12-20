import infoDesaDummy from '../data/info_desa.json';
import { jalankanQueryPublik } from './supabase';
import type { InfoDesa } from './types';

function bacaInfoDesaLokal(): InfoDesa {
  if (!infoDesaDummy || typeof infoDesaDummy !== 'object') {
    throw new Error('Data informasi kantor desa tidak dapat dimuat.');
  }
  return infoDesaDummy as InfoDesa;
}

/**
 * Mengambil informasi umum kantor desa (alamat, jam pelayanan, kontak, tanggal pembaruan).
 * Membaca tabel `public.info_desa` di Supabase bila `.env` aktif.
 */
export async function getInfoDesa(): Promise<InfoDesa> {
  return jalankanQueryPublik<InfoDesa>(
    'info_desa',
    async (client) => {
      const { data, error } = await client
        .from('info_desa')
        .select(
          'nama_desa, kecamatan, kabupaten, deskripsi_hero, foto_hero_url, alamat_kantor, jam_pelayanan, nomor_whatsapp, peta_embed_url, terakhir_diperbarui, tampilkan_pita_contoh',
        )
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }
      if (!data) {
        throw new Error('Pengaturan informasi desa belum diisi di database.');
      }

      return data as InfoDesa;
    },
    bacaInfoDesaLokal,
  );
}

/**
 * Membentuk tautan WhatsApp `https://wa.me/...` hanya jika nomor sudah berupa angka asli.
 * Jika nomor masih berupa placeholder seperti `[Nomor WhatsApp Kantor Desa]`,
 * mengembalikan `null` agar tidak mengarah ke nomor acak.
 */
export function buatTautanWhatsApp(
  nomorRaw: string,
  pesanAwal = 'Assalamualaikum, saya ingin menanyakan informasi layanan Desa Tanjungsari.',
): string | null {
  if (!nomorRaw || nomorRaw.includes('[')) {
    return null;
  }

  const hanyaAngka = nomorRaw.replace(/\D/g, '');
  if (hanyaAngka.length < 9) {
    return null;
  }

  const nomorInternasional = hanyaAngka.startsWith('0')
    ? `62${hanyaAngka.slice(1)}`
    : hanyaAngka;

  return `https://wa.me/${nomorInternasional}?text=${encodeURIComponent(pesanAwal)}`;
}
