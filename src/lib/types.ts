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
  alamat_kantor: string;
  jam_pelayanan: string;
  nomor_whatsapp: string;
  terakhir_diperbarui: string;
}
