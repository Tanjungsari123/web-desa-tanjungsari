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
        .select('*')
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

/**
 * Memisahkan tautan Google Maps biasa vs URL khusus iframe `/maps/embed`.
 * Mencegah error `www.google.com refused to connect` apabila admin menempelkan
 * tautan berbagi Google Maps biasa (`maps.app.goo.gl` atau `google.com/maps/place/...`).
 */
export function uraiTautanPetaKantor(urlMentah?: string | null): {
  urlEmbedValid: string | null;
  urlBukaMaps: string | null;
} {
  if (!urlMentah) {
    return { urlEmbedValid: null, urlBukaMaps: null };
  }

  let bersih = urlMentah.trim();
  if (!bersih) {
    return { urlEmbedValid: null, urlBukaMaps: null };
  }

  // Jika admin menempelkan kode HTML <iframe src="..."> utuh, ambil nilai src-nya
  const cocokSrc = bersih.match(/src=["']([^"']+)["']/i);
  if (cocokSrc?.[1]) {
    bersih = cocokSrc[1].trim();
  }

  if (!/^https?:\/\//i.test(bersih)) {
    return { urlEmbedValid: null, urlBukaMaps: null };
  }

  try {
    const u = new URL(bersih);
    const host = u.hostname.toLowerCase();
    const apakahDomainGoogle =
      host.endsWith('google.com') ||
      host.endsWith('google.co.id') ||
      host === 'maps.app.goo.gl' ||
      host === 'goo.gl';

    const apakahEmbed =
      apakahDomainGoogle &&
      (u.pathname.startsWith('/maps/embed') ||
        u.searchParams.get('output') === 'embed');

    if (apakahEmbed) {
      return { urlEmbedValid: bersih, urlBukaMaps: null };
    }

    return { urlEmbedValid: null, urlBukaMaps: bersih };
  } catch {
    return { urlEmbedValid: null, urlBukaMaps: null };
  }
}
