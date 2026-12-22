import batasDesaDummy from '../data/batas_desa.json';
import titikPetaDummy from '../data/titik_peta.json';
import { jalankanQueryPublik } from './supabase';
import type {
  BatasAdministratifItem,
  DataWilayahDesa,
  KategoriTitikPeta,
  TitikPetaItem,
} from './types';

export interface InfoKategoriPeta {
  kode: KategoriTitikPeta;
  label: string;
  singkatanPin: string;
  warnaPin: string;
  /** Path SVG 24x24 untuk dirender di dalam pin peta, tombol filter, dan legenda */
  svgPathIkon: string;
}

export const DAFTAR_KATEGORI_PETA: InfoKategoriPeta[] = [
  {
    kode: 'pemerintahan',
    label: 'Balai Desa',
    singkatanPin: 'BD',
    warnaPin: '#1F5137',
    svgPathIkon:
      'M12 2L3 7v2h18V7L12 2zm-7 9h3v7H5v-7zm5.5 0h3v7h-3v-7zM16 11h3v7h-3v-7zM3 20h18v2H3v-2z',
  },
  {
    kode: 'dusun',
    label: 'Wilayah Dusun',
    singkatanPin: 'DS',
    warnaPin: '#2C6B4B',
    svgPathIkon:
      'M12 3L3 10.5h2.5V20h5v-5.5h3V20h5v-9.5H21L12 3z',
  },
  {
    kode: 'fasilitas',
    label: 'Fasilitas Umum',
    singkatanPin: 'FU',
    warnaPin: '#1E4E79',
    svgPathIkon:
      'M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
  },
  {
    kode: 'umkm',
    label: 'UMKM Warga',
    singkatanPin: 'UM',
    warnaPin: '#A94B17',
    svgPathIkon:
      'M4 4h16v2H4V4zm0 4l-1.5 5h1.5v7h10v-5h4v5h2v-7h1.5L20 8H4zm2 7h6v3H6v-3z',
  },
  {
    kode: 'wisata',
    label: 'Potensi Wisata',
    singkatanPin: 'WS',
    warnaPin: '#7A4E1D',
    svgPathIkon:
      'M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6zm5-3a2 2 0 100 4 2 2 0 000-4z',
  },
];

export function ambilInfoKategoriPeta(
  kategori: KategoriTitikPeta,
): InfoKategoriPeta {
  return (
    DAFTAR_KATEGORI_PETA.find((item) => item.kode === kategori) ??
    DAFTAR_KATEGORI_PETA[0]
  );
}

/**
 * Menghasilkan markup SVG pin peta berikon vektor untuk Leaflet `L.divIcon`.
 */
export function buatHtmlSvgPinKategori(kategori: KategoriTitikPeta): string {
  const info = ambilInfoKategoriPeta(kategori);

  return `
    <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 42C18 42 32 27.6 32 16C32 8.27 25.73 2 18 2C10.27 2 4 8.27 4 16C4 27.6 18 42 18 42Z" fill="${info.warnaPin}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="18" cy="15.8" r="9.2" fill="#000000" fill-opacity="0.16"/>
      <g transform="translate(10.8, 8.6) scale(0.6)">
        <path d="${info.svgPathIkon}" fill="#FFFFFF"/>
      </g>
    </svg>
  `;
}

export function bacaDataWilayahStatis(): DataWilayahDesa {
  if (
    !batasDesaDummy ||
    !batasDesaDummy.geojson_batas ||
    !Array.isArray(batasDesaDummy.batas_administratif)
  ) {
    throw new Error('Data batas wilayah desa belum lengkap atau tidak valid.');
  }
  return batasDesaDummy as unknown as DataWilayahDesa;
}

/**
 * Mengambil data poligon batas wilayah (GeoJSON statis), digabung dengan
 * metadata luas, ketinggian, jumlah dusun/RW, serta tabel batas administratif
 * dari Supabase bila `.env` sudah aktif.
 */
export async function getDataWilayahDesa(): Promise<DataWilayahDesa> {
  const dasarStatis = bacaDataWilayahStatis();

  return jalankanQueryPublik<DataWilayahDesa>(
    'wilayah_desa',
    async (client) => {
      const [hasilProfil, hasilStat] = await Promise.all([
        client
          .from('profil_desa')
          .select(
            'luas_hektare, ketinggian_mdpl, catatan_wilayah, batas_administratif',
          )
          .eq('id', 1)
          .maybeSingle(),
        client
          .from('statistik_desa')
          .select('jumlah_dusun, jumlah_rw')
          .eq('id', 1)
          .maybeSingle(),
      ]);

      if (hasilProfil.error) {
        throw new Error(hasilProfil.error.message);
      }
      if (hasilStat.error) {
        throw new Error(hasilStat.error.message);
      }

      const p = hasilProfil.data;
      const s = hasilStat.data;

      const catatanMentah = p?.catatan_wilayah
        ? String(p.catatan_wilayah).trim()
        : '';
      const catatanBersih = catatanMentah
        .toLowerCase()
        .includes('simulasi terukur')
        ? ''
        : catatanMentah;

      return {
        ...dasarStatis,
        luas_hektare:
          p?.luas_hektare !== undefined && p?.luas_hektare !== null
            ? Number(p.luas_hektare)
            : dasarStatis.luas_hektare,
        ketinggian_mdpl:
          p?.ketinggian_mdpl !== undefined && p?.ketinggian_mdpl !== null
            ? Number(p.ketinggian_mdpl)
            : dasarStatis.ketinggian_mdpl,
        jumlah_dusun:
          s?.jumlah_dusun !== undefined && s?.jumlah_dusun !== null
            ? Number(s.jumlah_dusun)
            : dasarStatis.jumlah_dusun,
        jumlah_rw:
          s?.jumlah_rw !== undefined && s?.jumlah_rw !== null
            ? Number(s.jumlah_rw)
            : dasarStatis.jumlah_rw,
        catatan_data: catatanBersih,
        batas_administratif:
          Array.isArray(p?.batas_administratif) &&
          p.batas_administratif.length > 0
            ? (p.batas_administratif as BatasAdministratifItem[])
            : dasarStatis.batas_administratif,
      };
    },
    () => dasarStatis,
  );
}

function bacaTitikPetaLokal(): TitikPetaItem[] {
  if (!Array.isArray(titikPetaDummy)) {
    throw new Error('Format data titik peta desa tidak valid.');
  }
  return titikPetaDummy as unknown as TitikPetaItem[];
}

/**
 * Mengambil daftar titik lokasi penting di lingkungan Desa Tanjungsari.
 */
export async function getTitikPetaDesa(): Promise<TitikPetaItem[]> {
  return jalankanQueryPublik<TitikPetaItem[]>(
    'titik_peta',
    async (client) => {
      const { data, error } = await client
        .from('titik_peta')
        .select(
          'id, nama, kategori, dusun, lat, lng, deskripsi, keterangan_lokasi, urutan',
        )
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => {
        const ketMentah = String(baris.keterangan_lokasi ?? '');
        const ketBersih = ketMentah.toLowerCase().includes('titik simulasi')
          ? 'Pusat Pemerintahan Desa Tanjungsari'
          : ketMentah;
        return {
          id: Number(baris.id),
          nama: String(baris.nama ?? ''),
          kategori: baris.kategori as KategoriTitikPeta,
          dusun: String(baris.dusun ?? ''),
          koordinat: [Number(baris.lat), Number(baris.lng)],
          deskripsi: String(baris.deskripsi ?? ''),
          keterangan_lokasi: ketBersih,
        };
      });
    },
    bacaTitikPetaLokal,
  );
}
