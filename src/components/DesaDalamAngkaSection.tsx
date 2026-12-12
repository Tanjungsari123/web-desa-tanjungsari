import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight,
  faHouse,
  faLayerGroup,
  faMap,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import type { StatistikDesa } from '../lib/types';
import StatusMuatData from './StatusMuatData';

interface DesaDalamAngkaSectionProps {
  statistik: StatistikDesa | null;
  sedangMemuat: boolean;
  pesanGalat: string | null;
  onMuatUlang: () => void;
}

interface KartuAngka {
  label: string;
  nilai: number;
  satuan: string;
  ikon: IconDefinition;
}

export default function DesaDalamAngkaSection({
  statistik,
  sedangMemuat,
  pesanGalat,
  onMuatUlang,
}: DesaDalamAngkaSectionProps) {
  const daftarKartu: KartuAngka[] = statistik
    ? [
        {
          label: 'Jumlah Penduduk',
          nilai: statistik.jumlah_penduduk,
          satuan: 'Jiwa',
          ikon: faUsers,
        },
        {
          label: 'Kepala Keluarga',
          nilai: statistik.jumlah_kk,
          satuan: 'KK',
          ikon: faHouse,
        },
        {
          label: 'Wilayah Dusun',
          nilai: statistik.jumlah_dusun,
          satuan: 'Dusun',
          ikon: faMap,
        },
        {
          label: 'Rukun Warga',
          nilai: statistik.jumlah_rw,
          satuan: 'RW',
          ikon: faLayerGroup,
        },
      ]
    : [];

  return (
    <section
      aria-labelledby="judul-desa-dalam-angka"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-[65ch]">
          <p className="kicker-editorial">Data &amp; Demografi</p>
          <h2
            id="judul-desa-dalam-angka"
            className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
          >
            Desa dalam angka
          </h2>
          <p className="mt-2 text-base leading-relaxed text-content-muted">
            Ringkasan agregat kependudukan dan pembagian wilayah Desa Tanjungsari.
          </p>
        </div>

        <Link
          to="/statistik"
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle sm:self-auto"
        >
          <span>Lihat infografis &amp; grafik</span>
          <FontAwesomeIcon
            icon={faArrowRight}
            className="h-3.5 w-3.5 text-primary-text"
            aria-hidden="true"
          />
        </Link>
      </div>

      {sedangMemuat ? (
        <div className="card-surface rounded-md p-8 text-center text-base text-content-muted">
          Memuat data statistik desa...
        </div>
      ) : pesanGalat ? (
        <StatusMuatData
          jenis="gagal"
          pesan={pesanGalat}
          onMuatUlang={onMuatUlang}
        />
      ) : !statistik ? (
        <StatusMuatData
          jenis="kosong"
          pesan="Data statistik kependudukan belum tersedia."
          onMuatUlang={onMuatUlang}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 divide-y divide-border-subtle overflow-hidden rounded-md border border-border-subtle bg-surface sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {daftarKartu.map((item, idx) => (
              <div
                key={item.label}
                className={`flex flex-col justify-between p-6 ${
                  idx < 2 ? 'sm:border-b sm:border-border-subtle lg:border-b-0' : ''
                } ${idx % 2 === 0 ? 'sm:border-r sm:border-border-subtle lg:border-r' : ''}`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-content-muted">
                  <FontAwesomeIcon
                    icon={item.ikon}
                    className="h-3.5 w-3.5 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-editorial text-3xl font-bold tracking-tight text-content sm:text-4xl">
                    {item.nilai.toLocaleString('id-ID')}
                  </span>
                  <span className="text-sm font-semibold text-primary-text">
                    {item.satuan}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {statistik.keterangan && (
            <p className="mt-3 text-xs text-content-muted">
              * {statistik.keterangan}
            </p>
          )}
        </>
      )}
    </section>
  );
}
