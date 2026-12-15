import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import KepalaHalaman, { type JenisIdentitasHalaman } from './KepalaHalaman';
import { VektorBalaiDesa } from './VektorPedesaan';

interface KerangkaHalamanBaruProps {
  kicker: string;
  judul: string;
  deskripsi: string;
  keteranganTahap: string;
  identitas: JenisIdentitasHalaman;
}

/**
 * Kerangka halaman sementara yang rapi untuk rute baru pada menu dropdown
 * sebelum konten interaktifnya diisi pada Tahap 5-7.
 */
export default function KerangkaHalamanBaru({
  kicker,
  judul,
  deskripsi,
  keteranganTahap,
  identitas,
}: KerangkaHalamanBaruProps) {
  return (
    <div>
      <KepalaHalaman
        kicker={kicker}
        judul={judul}
        deskripsi={deskripsi}
        identitas={identitas}
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="card-surface rounded-md p-7 text-center sm:p-12">
          <VektorBalaiDesa className="mx-auto h-20 w-40 text-primary-text sm:h-24 sm:w-44" />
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
