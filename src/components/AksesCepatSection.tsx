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
  judul: string;
  deskripsi: string;
  tujuan: string;
  ikon: IconDefinition;
  apakahAnchorLokal?: boolean;
}

const DAFTAR_AKSES_CEPAT: ItemAksesCepat[] = [
  {
    judul: 'Syarat surat',
    deskripsi: 'Cek berkas yang perlu dibawa sebelum mengurus surat di balai desa',
    tujuan: '/layanan-surat',
    ikon: faFileLines,
  },
  {
    judul: 'Pengumuman terbaru',
    deskripsi: 'Lihat informasi kegiatan warga dan kabar resmi pemerintah desa',
    tujuan: '/berita',
    ikon: faBullhorn,
  },
  {
    judul: 'Kontak kantor desa',
    deskripsi: 'Hubungi perangkat pelayanan desa melalui WhatsApp pada jam kerja',
    tujuan: '/kontak',
    ikon: faComments,
  },
  {
    judul: 'Lokasi dan jam pelayanan',
    deskripsi: 'Lihat alamat balai desa, peta lokasi, serta jadwal buka pelayanan',
    tujuan: '#kontak-lokasi',
    ikon: faLocationDot,
    apakahAnchorLokal: true,
  },
];

export default function AksesCepatSection() {
  return (
    <section
      aria-labelledby="judul-akses-cepat"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mb-8 max-w-[65ch]">
        <h2
          id="judul-akses-cepat"
          className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
        >
          Akses cepat layanan warga
        </h2>
        <p className="mt-2 text-base leading-relaxed text-content-muted">
          Pilih layanan utama yang paling sering dibutuhkan warga Desa Tanjungsari.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {DAFTAR_AKSES_CEPAT.map((item) => {
          const isiBaris = (
            <>
              <div className="flex min-w-0 items-start gap-4 sm:items-center">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <FontAwesomeIcon
                    icon={item.ikon}
                    className="h-5 w-5"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-sans text-lg font-bold text-content transition-colors group-hover:text-primary-text">
                    {item.judul}
                  </h3>
                  <p className="mt-1 text-base leading-relaxed text-content-muted">
                    {item.deskripsi}
                  </p>
                </div>
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-primary-text transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </span>
            </>
          );

          const kelasBaris =
            'card-surface group flex min-h-[88px] w-full items-center justify-between gap-4 rounded-2xl p-5 transition-all duration-300 hover:border-border-strong sm:p-6';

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
