import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRight,
  faBullhorn,
  faComments,
  faFileLines,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons';

interface ItemAksesCepat {
  nomor: string;
  judul: string;
  deskripsi: string;
  tujuan: string;
  ikon: IconDefinition;
  apakahAnchorLokal?: boolean;
}

const DAFTAR_AKSES_CEPAT: ItemAksesCepat[] = [
  {
    nomor: '01',
    judul: 'Syarat surat',
    deskripsi: 'Daftar berkas yang perlu dibawa sebelum mengurus surat di balai desa',
    tujuan: '/layanan-surat',
    ikon: faFileLines,
  },
  {
    nomor: '02',
    judul: 'Pengumuman terbaru',
    deskripsi: 'Informasi kegiatan warga, jadwal posyandu, dan kabar pemerintah desa',
    tujuan: '/berita',
    ikon: faBullhorn,
  },
  {
    nomor: '03',
    judul: 'Kontak kantor desa',
    deskripsi: 'Hubungi perangkat pelayanan desa melalui WhatsApp pada jam kerja',
    tujuan: '/kontak',
    ikon: faComments,
  },
  {
    nomor: '04',
    judul: 'Lokasi dan jam pelayanan',
    deskripsi: 'Alamat balai desa, peta wilayah, serta jadwal buka loket pelayanan',
    tujuan: '#kontak-lokasi',
    ikon: faLocationDot,
    apakahAnchorLokal: true,
  },
];

export default function AksesCepatSection() {
  return (
    <section
      aria-labelledby="judul-akses-cepat"
      className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mb-6 max-w-[65ch] sm:mb-8">
        <p className="kicker-editorial">Pintasan Layanan</p>
        <h2
          id="judul-akses-cepat"
          className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
        >
          Akses cepat layanan warga
        </h2>
        <p className="mt-2 text-base leading-relaxed text-content-muted">
          Pilih kebutuhan utama yang paling sering dicari warga Desa Tanjungsari.
        </p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border-subtle overflow-hidden rounded-md border border-border-subtle bg-surface lg:grid-cols-2 lg:divide-y-0">
        {DAFTAR_AKSES_CEPAT.map((item, idx) => {
          const batasGridDesktop =
            idx === 0
              ? 'lg:border-r lg:border-b lg:border-border-subtle'
              : idx === 1
                ? 'lg:border-b lg:border-border-subtle'
                : idx === 2
                  ? 'lg:border-r lg:border-border-subtle'
                  : '';

          const isiBaris = (
            <>
              <div className="flex min-w-0 items-start gap-4">
                <span className="font-editorial pt-0.5 text-sm font-bold tracking-wider text-primary-text">
                  {item.nomor}
                </span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 font-sans text-base font-bold text-content transition-colors group-hover:text-primary-text sm:text-lg">
                    <FontAwesomeIcon
                      icon={item.ikon}
                      className="h-4 w-4 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>{item.judul}</span>
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-content-muted sm:text-base">
                    {item.deskripsi}
                  </p>
                </div>
              </div>

              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center text-content-muted transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary-text sm:mt-1 sm:h-8 sm:w-8">
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </span>
            </>
          );

          const kelasBaris = `group flex w-full items-start justify-between gap-3 border-l-[3px] border-l-transparent p-4 transition-colors hover:border-l-primary hover:bg-surface-subtle/60 sm:min-h-[96px] sm:gap-4 sm:p-6 ${batasGridDesktop}`;

          if (item.apakahAnchorLokal) {
            return (
              <a key={item.judul} href={item.tujuan} className={kelasBaris}>
                {isiBaris}
              </a>
            );
          }

          return (
            <Link key={item.judul} to={item.tujuan} className={kelasBaris}>
              {isiBaris}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
