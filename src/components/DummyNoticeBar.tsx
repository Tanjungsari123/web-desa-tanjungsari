import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SHOW_DUMMY_LABEL } from '../lib/config';

/**
 * Satu strip pemberitahuan tipis di tingkat situs selama masa pengembangan,
 * menggantikan belasan pill-badge kuning yang tersebar di kartu-kartu.
 */
export default function DummyNoticeBar() {
  const [ditutup, setDitutup] = useState(false);

  if (!SHOW_DUMMY_LABEL || ditutup) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Keterangan mode data contoh"
      className="border-b border-border-subtle bg-surface-subtle text-xs text-content-muted"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <p className="flex min-w-0 items-center gap-2 leading-snug">
          <FontAwesomeIcon
            icon={faCircleInfo}
            className="h-3.5 w-3.5 shrink-0 text-primary-text"
            aria-hidden="true"
          />
          <span>
            <strong className="font-semibold text-content">
              Mode Data Contoh:
            </strong>{' '}
            Angka, placeholder pejabat, dan foto ilustrasi digunakan sementara
            hingga data resmi Pemerintah Desa Tanjungsari diverifikasi.
          </span>
        </p>

        <button
          type="button"
          onClick={() => setDitutup(true)}
          aria-label="Sembunyikan pemberitahuan data contoh"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-border-subtle bg-surface px-2 text-xs font-medium text-content transition-colors hover:bg-surface-muted"
        >
          <FontAwesomeIcon icon={faXmark} className="h-3 w-3" aria-hidden="true" />
          <span className="hidden sm:inline">Tutup</span>
        </button>
      </div>
    </div>
  );
}
