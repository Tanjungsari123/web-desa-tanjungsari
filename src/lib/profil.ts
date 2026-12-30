import profilDummy from '../data/profil_desa.json';
import perangkatDummy from '../data/perangkat_desa.json';
import { jalankanQueryPublik } from './supabase';
import type {
  KategoriJabatanPerangkat,
  PerangkatDesaItem,
  ProfilDesa,
} from './types';

function bacaProfilLokal(): ProfilDesa {
  if (
    !profilDummy ||
    !Array.isArray(profilDummy.sejarah) ||
    typeof profilDummy.visi !== 'string' ||
    !Array.isArray(profilDummy.misi)
  ) {
    throw new Error('Data profil desa belum lengkap atau tidak valid.');
  }
  return profilDummy as ProfilDesa;
}

/**
 * Mengambil informasi sejarah singkat, visi, dan misi Desa Tanjungsari.
 */
export async function getProfilDesa(): Promise<ProfilDesa> {
  return jalankanQueryPublik<ProfilDesa>(
    'profil_desa',
    async (client) => {
      const { data, error } = await client
        .from('profil_desa')
        .select('sejarah, visi, misi')
        .eq('id', 1)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }
      if (!data) {
        return { sejarah: [], visi: '', misi: [] };
      }

      return {
        sejarah: Array.isArray(data.sejarah) ? (data.sejarah as string[]) : [],
        visi: typeof data.visi === 'string' ? data.visi : '',
        misi: Array.isArray(data.misi) ? (data.misi as string[]) : [],
      };
    },
    bacaProfilLokal,
  );
}

function bacaPerangkatLokal(): PerangkatDesaItem[] {
  if (!Array.isArray(perangkatDummy)) {
    throw new Error('Format data perangkat desa tidak valid.');
  }
  return [...(perangkatDummy as PerangkatDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
  );
}

/**
 * Mengambil daftar perangkat Desa Tanjungsari diurutkan sesuai struktur jabatan.
 */
export async function getPerangkatDesa(): Promise<PerangkatDesaItem[]> {
  return jalankanQueryPublik<PerangkatDesaItem[]>(
    'perangkat_desa',
    async (client) => {
      const { data, error } = await client
        .from('perangkat_desa')
        .select('*')
        .order('urutan', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []).map((baris) => ({
        id: Number(baris.id),
        parent_id:
          'parent_id' in baris
            ? baris.parent_id !== null && baris.parent_id !== undefined
              ? Number(baris.parent_id)
              : null
            : undefined,
        nama: String(baris.nama ?? ''),
        jabatan: String(baris.jabatan ?? ''),
        kategori_jabatan: baris.kategori_jabatan as KategoriJabatanPerangkat,
        masa_jabatan: String(baris.masa_jabatan ?? ''),
        tupoksi: Array.isArray(baris.tupoksi)
          ? (baris.tupoksi as string[])
          : [],
        urutan: Number(baris.urutan ?? 1),
        foto_url: baris.foto_url ? String(baris.foto_url) : null,
      }));
    },
    bacaPerangkatLokal,
  );
}

/**
 * Label ringkas untuk setiap kelompok struktur organisasi pemerintah desa.
 */
export function ambilLabelKategoriJabatan(
  kategori: KategoriJabatanPerangkat,
): string {
  switch (kategori) {
    case 'kepala_desa':
      return 'Pimpinan Pemerintah Desa';
    case 'sekretariat':
      return 'Unsur Sekretariat Desa';
    case 'pelaksana_teknis':
      return 'Unsur Pelaksana Teknis';
    case 'kewilayahan':
      return 'Unsur Pelaksana Kewilayahan';
  }
}

const PETA_ROMAWI_DUSUN: Record<string, string> = {
  I: '1',
  II: '2',
  III: '3',
  IV: '4',
  V: '5',
  VI: '6',
  VII: '7',
  VIII: '8',
  IX: '9',
  X: '10',
};

/**
 * Menghasilkan 2 karakter inisial untuk avatar perangkat desa.
 */
export function ambilInisialPerangkat(nama: string, jabatan: string): string {
  if (nama.includes('[') && /^kepala dusun\s+/i.test(jabatan)) {
    const kodeDusun = jabatan
      .replace(/^kepala dusun\s+/i, '')
      .trim()
      .toUpperCase();
    if (kodeDusun) {
      const kodeRingkas = PETA_ROMAWI_DUSUN[kodeDusun] ?? kodeDusun.slice(0, 1);
      return `D${kodeRingkas}`;
    }
  }

  const sumber = nama.includes('[') ? jabatan : nama;
  const teksBersih = sumber.replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
  const daftarKata = teksBersih.split(/\s+/).filter(Boolean);

  if (daftarKata.length === 0) {
    return 'PD';
  }

  if (daftarKata.length === 1) {
    return daftarKata[0].slice(0, 2).toUpperCase();
  }

  return `${daftarKata[0][0]}${daftarKata[1][0]}`.toUpperCase();
}
