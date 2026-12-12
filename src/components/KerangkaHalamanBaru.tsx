import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { VektorBalaiDesa } from './VektorPedesaan';

interface KerangkaHalamanBaruProps {
  kicker: string;
  judul: string;
  deskripsi: string;
  keteranganTahap: string;
}

/**
 * Kerangka halaman sementara yang rapi untuk rute baru pada menu dropdown
 * sebelum konten interaktifnya diisi pada Tahap 4–7.
 */
export default function KerangkaHalamanBaru({
  kicker,
  judul,
  deskripsi,
  keteranganTahap,
}: KerangkaHalamanBaruProps) {
  return (
    <div>
      <section className="bg-pattern-anyaman border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="kicker-editorial">{kicker}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
            {judul}
          </h1>
          <p className="mt-3 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
            {deskripsi}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="card-surface rounded-md p-8 text-center sm:p-12">
          <VektorBalaiDesa className="mx-auto h-24 w-44 text-primary-text" />
          <h2 className="mt-4 text-xl font-bold text-content sm:text-2xl">
            Halaman sedang disiapkan
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-content-muted">
            {keteranganTahap}
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={faArrowLeft}
                className="h-3.5 w-3.5 text-primary-text"
                aria-hidden="true"
              />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
