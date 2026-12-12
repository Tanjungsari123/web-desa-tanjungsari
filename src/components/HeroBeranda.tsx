import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileLines,
  faImage,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';

interface HeroBerandaProps {
  deskripsi: string;
}

export default function HeroBeranda({ deskripsi }: HeroBerandaProps) {
  return (
    <section className="border-b border-border-subtle bg-gradient-to-b from-white to-surface-cream">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Teks & Aksi */}
          <div className="min-w-0 lg:col-span-7">
            <span className="inline-flex items-center rounded-full bg-primary-light px-3.5 py-1 text-sm font-semibold text-primary">
              Website Resmi Pemerintah Desa
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-content sm:text-4xl lg:text-5xl">
              Selamat datang di Desa Tanjungsari
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-content-muted sm:text-lg">
              {deskripsi}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/layanan-surat"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark"
              >
                <FontAwesomeIcon
                  icon={faFileLines}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Lihat syarat surat</span>
              </Link>

              <Link
                to="/kontak"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-primary/35 bg-white px-5 py-3 text-base font-semibold text-primary transition-colors hover:bg-primary-light"
              >
                <FontAwesomeIcon
                  icon={faPhone}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Hubungi kantor desa</span>
              </Link>
            </div>
          </div>

          {/* Kolom Placeholder Foto Desa */}
          <div className="min-w-0 lg:col-span-5">
            <div
              role="img"
              aria-label="Placeholder foto suasana Desa Tanjungsari"
              className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary/35 bg-gradient-to-br from-primary-light via-white to-surface-cream p-6 text-center shadow-sm"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <FontAwesomeIcon
                  icon={faImage}
                  className="h-6 w-6"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-4 rounded-lg bg-white/90 px-3.5 py-1.5 text-base font-bold tracking-wide text-primary shadow-2xs">
                [FOTO: suasana desa]
              </p>
              <p className="mt-2 max-w-xs text-sm text-content-muted">
                Placeholder foto utama balai desa atau bentang alam Desa
                Tanjungsari
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
