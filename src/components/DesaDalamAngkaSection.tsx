import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faHouse,
  faLayerGroup,
  faMap,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import type { StatistikDesa } from '../lib/types';
import DummyBadge from './DummyBadge';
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
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            id="judul-desa-dalam-angka"
            className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
          >
            Desa dalam angka
          </h2>
          <DummyBadge />
        </div>
        <p className="mt-1 text-base text-content-muted">
          Gambaran umum kependudukan dan pembagian wilayah Desa Tanjungsari.
        </p>
      </div>

      {sedangMemuat ? (
        <div className="rounded-2xl border border-border-subtle bg-white p-8 text-center text-base text-content-muted">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {daftarKartu.map((item) => (
              <div
                key={item.label}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <FontAwesomeIcon
                        icon={item.ikon}
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-base font-semibold text-content">
                      {item.label}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
                    {item.nilai.toLocaleString('id-ID')}
                  </span>
                  <span className="text-base font-medium text-content-muted">
                    {item.satuan}
                  </span>
                </div>

                <div className="mt-3">
                  <DummyBadge />
                </div>
              </div>
            ))}
          </div>

          {statistik.keterangan && (
            <p className="mt-4 text-sm text-content-muted">
              * {statistik.keterangan}
            </p>
          )}
        </>
      )}
    </section>
  );
}
