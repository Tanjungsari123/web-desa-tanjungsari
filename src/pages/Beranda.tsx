import { useCallback, useEffect, useState } from 'react';
import type { BeritaItem, InfoDesa, StatistikDesa } from '../lib/types';
import { getBeritaTerbit } from '../lib/berita';
import { getStatistikDesa } from '../lib/statistik';
import { getInfoDesa } from '../lib/infoDesa';
import { usePageMeta } from '../lib/seo';
import HeroBeranda from '../components/HeroBeranda';
import AksesCepatSection from '../components/AksesCepatSection';
import PengumumanTerbaruSection from '../components/PengumumanTerbaruSection';
import DesaDalamAngkaSection from '../components/DesaDalamAngkaSection';
import PotensiDesaSection from '../components/PotensiDesaSection';
import KontakLokasiSection from '../components/KontakLokasiSection';

const DESKRIPSI_HERO_DEFAULT =
  'Pusat informasi resmi, pengumuman kegiatan warga, potensi lokal, dan panduan persyaratan layanan surat Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.';
const FOTO_HERO_DEFAULT = '/images/contoh/sawah-tasikmalaya.webp';

export default function Beranda() {
  usePageMeta(
    'Beranda | Desa Tanjungsari',
    'Website resmi Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya. Informasi layanan surat, pengumuman terbaru, potensi lokal, dan kontak kantor desa.',
  );

  const [daftarBerita, setDaftarBerita] = useState<BeritaItem[]>([]);
  const [memuatBerita, setMemuatBerita] = useState(true);
  const [galatBerita, setGalatBerita] = useState<string | null>(null);

  const [statistik, setStatistik] = useState<StatistikDesa | null>(null);
  const [memuatStatistik, setMemuatStatistik] = useState(true);
  const [galatStatistik, setGalatStatistik] = useState<string | null>(null);

  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);
  const [memuatInfo, setMemuatInfo] = useState(true);
  const [galatInfo, setGalatInfo] = useState<string | null>(null);

  const muatBerita = useCallback(async () => {
    setMemuatBerita(true);
    setGalatBerita(null);
    try {
      const data = await getBeritaTerbit(4);
      setDaftarBerita(data);
    } catch {
      setGalatBerita(
        'Pengumuman terbaru tidak dapat dimuat saat ini. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatBerita(false);
    }
  }, []);

  const muatStatistik = useCallback(async () => {
    setMemuatStatistik(true);
    setGalatStatistik(null);
    try {
      const data = await getStatistikDesa();
      setStatistik(data);
    } catch {
      setGalatStatistik(
        'Data statistik penduduk tidak dapat dimuat saat ini. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatStatistik(false);
    }
  }, []);

  const muatInfoDesa = useCallback(async () => {
    setMemuatInfo(true);
    setGalatInfo(null);
    try {
      const data = await getInfoDesa();
      setInfoDesa(data);
    } catch {
      setGalatInfo(
        'Informasi alamat dan kontak kantor desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatInfo(false);
    }
  }, []);

  useEffect(() => {
    void muatBerita();
    void muatStatistik();
    void muatInfoDesa();
  }, [muatBerita, muatStatistik, muatInfoDesa]);

  return (
    <div>
      <HeroBeranda
        deskripsi={infoDesa?.deskripsi_hero ?? DESKRIPSI_HERO_DEFAULT}
        fotoUrl={infoDesa ? infoDesa.foto_hero_url : FOTO_HERO_DEFAULT}
      />

      <AksesCepatSection />

      <PengumumanTerbaruSection
        daftarBerita={daftarBerita}
        sedangMemuat={memuatBerita}
        pesanGalat={galatBerita}
        onMuatUlang={muatBerita}
      />

      <DesaDalamAngkaSection
        statistik={statistik}
        sedangMemuat={memuatStatistik}
        pesanGalat={galatStatistik}
        onMuatUlang={muatStatistik}
      />

      <PotensiDesaSection />

      <KontakLokasiSection
        infoDesa={infoDesa}
        sedangMemuat={memuatInfo}
        pesanGalat={galatInfo}
        onMuatUlang={muatInfoDesa}
      />
    </div>
  );
}
