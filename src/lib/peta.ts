import batasDesaDummy from '../data/batas_desa.json';
import titikPetaDummy from '../data/titik_peta.json';
import type {
  DataWilayahDesa,
  KategoriTitikPeta,
  TitikPetaItem,
} from './types';

export interface InfoKategoriPeta {
  kode: KategoriTitikPeta;
  label: string;
  singkatanPin: string;
  warnaPin: string;
}

export const DAFTAR_KATEGORI_PETA: InfoKategoriPeta[] = [
  {
    kode: 'pemerintahan',
    label: 'Balai Desa',
    singkatanPin: 'BD',
    warnaPin: '#1F5137',
  },
  {
    kode: 'dusun',
    label: 'Wilayah Dusun',
    singkatanPin: 'DS',
    warnaPin: '#2C6B4B',
  },
  {
    kode: 'fasilitas',
    label: 'Fasilitas Umum',
    singkatanPin: 'FU',
    warnaPin: '#1E4E79',
  },
  {
    kode: 'umkm',
    label: 'UMKM Warga',
    singkatanPin: 'UM',
    warnaPin: '#A94B17',
  },
  {
    kode: 'wisata',
    label: 'Potensi Wisata',
    singkatanPin: 'WS',
    warnaPin: '#7A4E1D',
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
 * Mengambil data poligon batas wilayah, luas, serta tabel batas administratif desa.
 * Poligon GeoJSON tetap dibaca dari file statis agar perangkat desa tidak terbebani
 * mengedit koordinat poligon di panel admin.
 */
export async function getDataWilayahDesa(): Promise<DataWilayahDesa> {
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
 * Mengambil daftar titik lokasi penting di lingkungan Desa Tanjungsari.
 * Pada Tahap 8, titik UMKM, Wisata, dan Fasilitas dapat diperkaya dari Supabase.
 */
export async function getTitikPetaDesa(): Promise<TitikPetaItem[]> {
  if (!Array.isArray(titikPetaDummy)) {
    throw new Error('Format data titik peta desa tidak valid.');
  }

  return titikPetaDummy as unknown as TitikPetaItem[];
}
