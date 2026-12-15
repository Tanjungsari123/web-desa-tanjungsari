import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import type {
  DataWilayahDesa,
  KategoriTitikPeta,
  TitikPetaItem,
} from '../lib/types';
import { getDataWilayahDesa, getTitikPetaDesa } from '../lib/peta';
import PetaWilayahWrapper from './PetaWilayahWrapper';
import StatusMuatData from './StatusMuatData';

interface RingkasanPetaDesaProps {
  tundaHinggaTerlihat?: boolean;
  idTitikFokusAwal?: number | null;
}

export default function RingkasanPetaDesa({
  tundaHinggaTerlihat = true,
  idTitikFokusAwal = null,
}: RingkasanPetaDesaProps) {
  const [dataWilayah, setDataWilayah] = useState<DataWilayahDesa | null>(null);
  const [daftarTitik, setDaftarTitik] = useState<TitikPetaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [kategoriAktif, setKategoriAktif] = useState<
    KategoriTitikPeta | 'semua'
  >('semua');

  const muatData = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const [wilayah, titik] = await Promise.all([
        getDataWilayahDesa(),
        getTitikPetaDesa(),
      ]);
      setDataWilayah(wilayah);
      setDaftarTitik(titik);
    } catch {
      setGalat('Ringkasan peta wilayah desa gagal dimuat.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  if (memuat) {
    return (
      <div
        role="status"
        className="card-surface flex min-h-[340px] items-center justify-center rounded-md p-6 text-center text-sm text-content-muted"
      >
        Memuat ringkasan peta wilayah desa...
      </div>
    );
  }

  if (galat || !dataWilayah) {
    return (
      <StatusMuatData
        jenis="gagal"
        pesan={galat ?? 'Data peta wilayah desa belum tersedia.'}
        onMuatUlang={muatData}
      />
    );
  }

  return (
    <div className="space-y-2.5">
      <PetaWilayahWrapper
        dataWilayah={dataWilayah}
        daftarTitik={daftarTitik}
        kategoriAktif={kategoriAktif}
        onUbahKategori={setKategoriAktif}
        idTitikFokus={kategoriAktif === 'semua' ? idTitikFokusAwal : null}
        modeRingkas={true}
        tundaHinggaTerlihat={tundaHinggaTerlihat}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-content-muted">
          Luas &plusmn;{dataWilayah.luas_hektare.toLocaleString('id-ID')} Ha
          &bull; {dataWilayah.jumlah_dusun} Dusun &bull;{' '}
          {daftarTitik.length} Titik Terpetakan
        </p>

        <Link
          to="/peta-desa"
          className="inline-flex min-h-[36px] items-center gap-1.5 self-start text-xs font-bold text-primary-text underline-offset-4 hover:underline sm:self-auto sm:text-sm"
        >
          <span>Buka halaman Peta Wilayah lengkap</span>
          <FontAwesomeIcon
            icon={faArrowRight}
            className="h-3 w-3"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
