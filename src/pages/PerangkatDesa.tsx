import { useCallback, useEffect, useState } from 'react';
import type { PerangkatDesaItem } from '../lib/types';
import { getPerangkatDesa } from '../lib/profil';
import { usePageMeta } from '../lib/seo';
import BaganPerangkatDesa from '../components/BaganPerangkatDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import StatusMuatData from '../components/StatusMuatData';

export default function PerangkatDesa() {
  usePageMeta(
    'Struktur Perangkat Desa | Desa Tanjungsari',
    'Bagan pohon struktur organisasi perangkat Pemerintah Desa Tanjungsari beserta masa jabatan dan rincian tugas pokok pelayanan (tupoksi).',
  );

  const [perangkat, setPerangkat] = useState<PerangkatDesaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);

  const muatPerangkat = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const data = await getPerangkatDesa();
      setPerangkat(data);
    } catch {
      setGalat(
        'Daftar perangkat desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatPerangkat();
  }, [muatPerangkat]);

  return (
    <div>
      <KepalaHalaman
        kicker="Pemerintahan Desa"
        judul="Struktur Organisasi Perangkat Desa"
        deskripsi="Bagan susunan perangkat Pemerintah Desa Tanjungsari. Pilih salah satu kotak jabatan untuk membaca masa jabatan serta rincian tugas pokok dan fungsi pelayanan (tupoksi)."
        identitas="perangkat"
      />

      <section
        id="perangkat-desa"
        aria-label="Bagan organisasi perangkat desa"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8 lg:py-18"
      >
        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-7 text-center text-base text-content-muted"
          >
            Memuat struktur perangkat desa...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatPerangkat}
          />
        ) : perangkat.length === 0 ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Daftar perangkat desa belum tersedia."
            onMuatUlang={muatPerangkat}
          />
        ) : (
          <BaganPerangkatDesa daftarPerangkat={perangkat} />
        )}
      </section>
    </div>
  );
}
