import profilDummy from '../data/profil_desa.json';
import perangkatDummy from '../data/perangkat_desa.json';
import type { PerangkatDesaItem, ProfilDesa } from './types';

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
 * Pada Tahap 4, isi fungsi ini akan membaca tabel `perangkat_desa` di Supabase.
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
 * Menghasilkan 2 huruf inisial untuk avatar perangkat desa.
 * Jika nama masih berupa placeholder `[Nama ...]`, inisial diambil dari jabatan
 * agar avatar tetap informatif, dan otomatis memakai nama asli saat diisi nanti.
 */
export function ambilInisialPerangkat(nama: string, jabatan: string): string {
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
