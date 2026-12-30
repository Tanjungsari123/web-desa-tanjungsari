export interface BeritaItem {
  id: number;
  judul: string;
  isi: string;
  gambar_url: string | null;
  terbit: boolean;
  dibuat_pada: string;
}

export interface RincianKategoriStatistik {
  label: string;
  jumlah: number;
  keterangan?: string;
}

export interface SebaranDusunStatistik {
  dusun: string;
  penduduk: number;
  kk: number;
  rw: number;
}

export interface StatistikGender {
  laki_laki: number;
  perempuan: number;
}

export interface StatistikDesa {
  jumlah_penduduk: number;
  jumlah_kk: number;
  jumlah_dusun: number;
  jumlah_rw: number;
  luas_wilayah_ha?: number;
  terakhir_diperbarui?: string;
  keterangan?: string;
  gender?: StatistikGender;
  kelompok_usia?: RincianKategoriStatistik[];
  pekerjaan_utama?: RincianKategoriStatistik[];
  tingkat_pendidikan?: RincianKategoriStatistik[];
  sebaran_dusun?: SebaranDusunStatistik[];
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
  tampilkan_pita_contoh?: boolean;
  foto_bagan_struktur_url?: string | null;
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
  parent_id?: number | null;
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
  logo_url?: string | null;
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

export type KategoriTitikPeta =
  | 'pemerintahan'
  | 'dusun'
  | 'fasilitas'
  | 'umkm'
  | 'wisata';

export interface TitikPetaItem {
  id: number;
  nama: string;
  kategori: KategoriTitikPeta;
  dusun: string;
  koordinat: [number, number];
  deskripsi: string;
  keterangan_lokasi: string;
}

export interface BatasAdministratifItem {
  arah: 'Utara' | 'Timur' | 'Selatan' | 'Barat';
  berbatasan_dengan: string;
  wilayah_induk: string;
  penanda_batas: string;
}

export interface GeoJsonPoligonDesa {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: {
      nama_desa: string;
      kecamatan: string;
      kabupaten: string;
      status_data: string;
    };
    geometry: {
      type: 'Polygon';
      coordinates: number[][][];
    };
  }>;
}

export interface DataWilayahDesa {
  luas_hektare: number;
  ketinggian_mdpl: number;
  jumlah_dusun: number;
  jumlah_rw: number;
  pusat_peta: [number, number];
  zoom_default: number;
  catatan_data: string;
  batas_administratif: BatasAdministratifItem[];
  geojson_batas: GeoJsonPoligonDesa;
}

export type KategoriUmkm =
  | 'Kuliner & Olahan Pangan'
  | 'Kerajinan & Anyaman'
  | 'Hasil Pertanian';

export interface UmkmItem {
  id: number;
  nama_produk: string;
  kategori: KategoriUmkm;
  kisaran_harga: string;
  pelaku_usaha: string;
  dusun: string;
  nomor_whatsapp: string;
  foto_url: string | null;
  ringkasan: string;
  deskripsi_lengkap: string;
  keunggulan: string[];
  id_titik_peta?: number | null;
  urutan: number;
}

export type KategoriWisata =
  | 'Agrowisata'
  | 'Wisata Alam'
  | 'Budaya & Edukasi';

export interface WisataDesaItem {
  id: number;
  nama_destinasi: string;
  kategori: KategoriWisata;
  dusun: string;
  foto_url: string | null;
  ringkasan: string;
  deskripsi_lengkap: string;
  daya_tarik: string[];
  fasilitas: string[];
  jam_kunjung: string;
  tiket_masuk: string;
  id_titik_peta: number;
  sorotan_utama?: boolean;
  urutan: number;
}
