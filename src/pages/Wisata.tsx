import { usePageMeta } from '../lib/seo';
import KerangkaHalamanBaru from '../components/KerangkaHalamanBaru';

export default function Wisata() {
  usePageMeta(
    'Wisata Desa | Desa Tanjungsari',
    'Potensi wisata alam, agrowisata perdesaan, dan daya tarik budaya lokal Desa Tanjungsari, Kecamatan Sukaresik.',
  );

  return (
    <KerangkaHalamanBaru
      kicker="Potensi Alam & Budaya"
      judul="Wisata Desa Tanjungsari"
      deskripsi="Daya tarik bentang alam perdesaan, agrowisata, dan kegiatan budaya masyarakat Desa Tanjungsari."
      keteranganTahap="Katalog destinasi wisata desa beserta informasi fasilitas, modal detail, dan integrasi titik lokasi ke Peta Desa akan dibangun pada Tahap 7."
      identitas="wisata"
    />
  );
}
