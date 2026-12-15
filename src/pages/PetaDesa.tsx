import { usePageMeta } from '../lib/seo';
import KerangkaHalamanBaru from '../components/KerangkaHalamanBaru';

export default function PetaDesa() {
  usePageMeta(
    'Peta Wilayah Desa | Desa Tanjungsari',
    'Peta wilayah administratif, garis batas desa, pembagian dusun, dan lokasi fasilitas umum Desa Tanjungsari.',
  );

  return (
    <KerangkaHalamanBaru
      kicker="Geografi & Wilayah"
      judul="Peta Wilayah Desa Tanjungsari"
      deskripsi="Peta batas administratif wilayah Desa Tanjungsari beserta titik lokasi balai desa, fasilitas umum, UMKM, dan wisata."
      keteranganTahap="Peta interaktif Leaflet + OpenStreetMap dengan garis batas wilayah desa dan filter titik lokasi akan dibangun pada Tahap 5."
      identitas="peta"
    />
  );
}
