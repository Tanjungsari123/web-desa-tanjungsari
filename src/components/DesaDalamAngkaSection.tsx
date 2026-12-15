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
      className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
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
          <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-subtle bg-surface lg:grid-cols-4 lg:divide-x lg:divide-border-subtle">
            {daftarKartu.map((item, idx) => (
              <div
                key={item.label}
                className={`flex flex-col justify-between p-4 sm:p-6 ${
                  idx < 2 ? 'border-b border-border-subtle lg:border-b-0' : ''
                } ${idx % 2 === 0 ? 'border-r border-border-subtle lg:border-r' : ''}`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:gap-2 sm:text-sm">
                  <FontAwesomeIcon
                    icon={item.ikon}
                    className="h-3.5 w-3.5 shrink-0 text-primary-text"
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-1.5 sm:mt-4 sm:gap-2">
                  <span className="font-editorial text-2xl font-bold tracking-tight text-content sm:text-4xl">
                    {item.nilai.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-semibold text-primary-text sm:text-sm">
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
