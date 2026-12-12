import infoDesaDummy from '../data/info_desa.json';
import type { InfoDesa } from './types';

/**
 * Mengambil informasi umum kantor desa (alamat, jam pelayanan, kontak, tanggal pembaruan).
 * Pada Tahap 4, fungsi ini dapat dihubungkan ke pengaturan desa di Supabase.
 */
export async function getInfoDesa(): Promise<InfoDesa> {
  if (!infoDesaDummy || typeof infoDesaDummy !== 'object') {
    throw new Error('Data informasi kantor desa tidak dapat dimuat.');
  }

  return infoDesaDummy as InfoDesa;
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
