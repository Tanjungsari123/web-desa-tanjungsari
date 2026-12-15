import { usePageMeta } from '../lib/seo';
import KerangkaHalamanBaru from '../components/KerangkaHalamanBaru';

export default function Umkm() {
  usePageMeta(
    'UMKM Unggulan | Desa Tanjungsari',
    'Katalog produk UMKM unggulan, olahan pangan, kerajinan anyaman, dan hasil pertanian warga Desa Tanjungsari.',
  );

  return (
    <KerangkaHalamanBaru
      kicker="Potensi Ekonomi"
      judul="UMKM Unggulan Desa Tanjungsari"
      deskripsi="Direktori produk usaha mikro, olahan kuliner, hasil pertanian, dan kerajinan tangan warga Desa Tanjungsari."
      keteranganTahap="Katalog produk UMKM lengkap dengan filter kategori, modal detail produk, dan tombol pemesanan WhatsApp penjual akan dibangun pada Tahap 7."
      identitas="umkm"
    />
  );
}
