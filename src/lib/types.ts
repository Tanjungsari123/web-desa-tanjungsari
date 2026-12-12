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

export interface PerangkatDesaItem {
  id: number;
  nama: string;
  jabatan: string;
  urutan: number;
  foto_url: string | null;
}

export interface LayananSuratItem {
  id: number;
  nama_surat: string;
  deskripsi: string;
  persyaratan: string[];
  catatan?: string;
  urutan: number;
}
