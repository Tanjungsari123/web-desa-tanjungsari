export interface BeritaItem {
  id: number;
  judul: string;
  isi: string;
  gambar_url: string | null;
  terbit: boolean;
  dibuat_pada: string;
}

export interface StatistikDesa {
  jumlah_penduduk: number;
  jumlah_kk: number;
  jumlah_dusun: number;
  jumlah_rw: number;
  keterangan?: string;
}

export interface InfoDesa {
  nama_desa: string;
  kecamatan: string;
  kabupaten: string;
  deskripsi_hero: string;
  foto_hero_url?: string | null;
  alamat_kantor: string;
  jam_pelayanan: string;
  nomor_whatsapp: string;
  peta_embed_url: string | null;
  terakhir_diperbarui: string;
}

export interface ProfilDesa {
  sejarah: string[];
  visi: string;
  misi: string[];
}

export type KategoriJabatanPerangkat =
  | 'kepala_desa'
  | 'sekretariat'
  | 'pelaksana_teknis'
  | 'kewilayahan';

export interface PerangkatDesaItem {
  id: number;
  nama: string;
  jabatan: string;
  kategori_jabatan: KategoriJabatanPerangkat;
  masa_jabatan: string;
  tupoksi: string[];
  urutan: number;
  foto_url: string | null;
}

export interface PengurusLembagaItem {
  jabatan: string;
  nama: string;
}

export interface LembagaDesaItem {
  id: number;
  singkatan: string;
  nama_lembaga: string;
  kategori: string;
  deskripsi: string;
  tugas_pokok: string[];
  pengurus: PengurusLembagaItem[];
  jadwal_pelayanan: string;
  urutan: number;
}

export interface LayananSuratItem {
  id: number;
  nama_surat: string;
  deskripsi: string;
  persyaratan: string[];
  catatan?: string;
  urutan: number;
}
