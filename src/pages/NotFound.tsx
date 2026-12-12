import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCompass,
  faFileLines,
  faHouse,
} from '@fortawesome/free-solid-svg-icons';
import { usePageMeta } from '../lib/seo';

export default function NotFound() {
  usePageMeta(
    'Halaman Tidak Ditemukan — Desa Tanjungsari',
    'Halaman yang Anda cari tidak tersedia di Website Resmi Desa Tanjungsari.',
  );

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="card-surface reveal-up rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
          <FontAwesomeIcon
            icon={faCompass}
            className="h-7 w-7"
            aria-hidden="true"
          />
        </div>

        <p className="mt-5 text-sm font-semibold tracking-wider text-accent-text uppercase">
          Halaman 404
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-content sm:text-4xl">
          Halaman tidak ditemukan
        </h1>

        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-content-muted">
          Alamat yang Anda buka mungkin salah ketik, sudah dipindahkan, atau
          belum tersedia. Silakan kembali ke Beranda atau pilih layanan di bawah.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
          >
            <FontAwesomeIcon
              icon={faHouse}
              className="h-4 w-4"
              aria-hidden="true"
            />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            to="/layanan-surat"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faFileLines}
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
            <span>Lihat Layanan Surat</span>
          </Link>
        </div>

        <div className="mt-6">
          <Link
            to="/kontak"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Atau hubungi kantor desa</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
