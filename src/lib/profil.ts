import profilDummy from '../data/profil_desa.json';
import perangkatDummy from '../data/perangkat_desa.json';
import type {
  KategoriJabatanPerangkat,
  PerangkatDesaItem,
  ProfilDesa,
} from './types';

/**
 * Mengambil informasi sejarah singkat, visi, dan misi Desa Tanjungsari.
 */
export async function getProfilDesa(): Promise<ProfilDesa> {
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
 * Mengambil daftar perangkat Desa Tanjungsari diurutkan sesuai struktur jabatan.
 * Pada Tahap 8, isi fungsi ini akan membaca tabel `perangkat_desa` di Supabase.
 */
export async function getPerangkatDesa(): Promise<PerangkatDesaItem[]> {
  if (!Array.isArray(perangkatDummy)) {
    throw new Error('Format data perangkat desa tidak valid.');
  }

  return [...(perangkatDummy as PerangkatDesaItem[])].sort(
    (a, b) => a.urutan - b.urutan,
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
 * Jika nama masih berupa placeholder `[Nama ...]`, inisial diambil dari jabatan
 * agar avatar tetap informatif, dan otomatis memakai nama asli saat diisi nanti.
 */
export function ambilInisialPerangkat(nama: string, jabatan: string): string {
  if (nama.includes('[') && /^kepala dusun\s+/i.test(jabatan)) {
    const kodeDusun = jabatan
      .replace(/^kepala dusun\s+/i, '')
      .trim()
      .toUpperCase();
    if (kodeDusun) {
      const angkaDusun = PETA_ROMAWI_DUSUN[kodeDusun] ?? kodeDusun.slice(0, 2);
      return `D${angkaDusun}`;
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
