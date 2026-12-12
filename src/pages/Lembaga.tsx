import { usePageMeta } from '../lib/seo';
import KerangkaHalamanBaru from '../components/KerangkaHalamanBaru';

export default function Lembaga() {
  usePageMeta(
    'Lembaga Masyarakat — Desa Tanjungsari',
    'Informasi lembaga kemasyarakatan Desa Tanjungsari: BPD, LPM, TP-PKK, Karang Taruna, BUMDes, dan Posyandu.',
  );

  return (
    <KerangkaHalamanBaru
      kicker="Kelembagaan Desa"
      judul="Lembaga Masyarakat Desa Tanjungsari"
      deskripsi="Peran, fungsi pelayanan, dan susunan pengurus lembaga kemasyarakatan di lingkungan Desa Tanjungsari."
      keteranganTahap="Daftar lengkap BPD, LPM, TP-PKK, Karang Taruna, BUMDes, dan Posyandu beserta modal rincian tugas lembaga akan dibangun pada Tahap 4."
    />
  );
}
