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
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6">
        <h2
          id="judul-akses-cepat"
          className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
        >
          Akses cepat layanan warga
        </h2>
        <p className="mt-1 text-base text-content-muted">
          Pilih kebutuhan utama yang paling sering dicari warga Desa Tanjungsari.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {DAFTAR_AKSES_CEPAT.map((item) => {
          const isiBaris = (
            <>
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <FontAwesomeIcon
                    icon={item.ikon}
                    className="h-5 w-5"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-content group-hover:text-primary">
                    {item.judul}
                  </h3>
                  <p className="mt-0.5 text-base text-content-muted">
                    {item.deskripsi}
                  </p>
                </div>
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-primary transition-transform group-hover:translate-x-1">
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </span>
            </>
          );

          const kelasBaris =
            'group flex min-h-[80px] w-full items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-white p-4 shadow-xs transition-all hover:border-primary/50 hover:shadow-md sm:p-5';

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
