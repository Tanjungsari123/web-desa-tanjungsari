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

function bacaDataWilayahLokal(): DataWilayahDesa {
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
  const dasarStatis = bacaDataWilayahLokal();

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
        catatan_data:
          p?.catatan_wilayah && String(p.catatan_wilayah).trim().length > 0
            ? String(p.catatan_wilayah)
            : dasarStatis.catatan_data,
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

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        nama: String(baris.nama ?? ''),
        kategori: baris.kategori as KategoriTitikPeta,
        dusun: String(baris.dusun ?? ''),
        koordinat: [Number(baris.lat), Number(baris.lng)],
        deskripsi: String(baris.deskripsi ?? ''),
        keterangan_lokasi: String(baris.keterangan_lokasi ?? ''),
      }));
    },
    bacaTitikPetaLokal,
  );
}
