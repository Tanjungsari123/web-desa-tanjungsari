import { usePageMeta } from '../lib/seo';
import KerangkaHalamanBaru from '../components/KerangkaHalamanBaru';

export default function Statistik() {
  usePageMeta(
    'Statistik & Infografis | Desa Tanjungsari',
    'Data statistik demografi, grafik komposisi penduduk, usia, pendidikan, pekerjaan, dan sebaran wilayah Desa Tanjungsari.',
  );

  return (
    <KerangkaHalamanBaru
      kicker="Data & Demografi"
      judul="Statistik & Infografis Desa"
      deskripsi="Visualisasi data agregat kependudukan, pendidikan, pekerjaan utama, serta sebaran warga per dusun di Desa Tanjungsari."
      keteranganTahap="Halaman infografis lengkap beserta grafik visual interaktif (gender, kelompok usia, pekerjaan, pendidikan, dan sebaran dusun) akan dibangun pada Tahap 6."
      identitas="statistik"
    />
  );
}
