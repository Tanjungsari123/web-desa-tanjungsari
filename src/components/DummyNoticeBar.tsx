import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo, faXmark } from '@fortawesome/free-solid-svg-icons';
import { SHOW_DUMMY_LABEL } from '../lib/config';
import { getInfoDesa } from '../lib/infoDesa';
import { apakahSupabaseAktif } from '../lib/supabase';

const KUNCI_STORAGE_PITA_CONTOH = 'desa-tanjungsari-pita-contoh';

function bacaPreferensiPitaAwal(): boolean {
  if (!SHOW_DUMMY_LABEL) {
    return false;
  }
  try {
    return localStorage.getItem(KUNCI_STORAGE_PITA_CONTOH) === 'true';
  } catch {
    return false;
  }
}

/**
 * Strip pemberitahuan opsional yang secara default disembunyikan,
 * namun dapat diaktifkan kembali sewaktu-waktu oleh admin dari `/admin`.
 */
export default function DummyNoticeBar() {
  const [ditutupSesiIni, setDitutupSesiIni] = useState(false);
  const [aktifDariPengaturan, setAktifDariPengaturan] = useState<boolean>(
    bacaPreferensiPitaAwal,
  );

  useEffect(() => {
    if (!SHOW_DUMMY_LABEL || !apakahSupabaseAktif()) {
      return;
    }

    let dibatalkan = false;
    getInfoDesa()
      .then((info) => {
        if (dibatalkan) return;
        const masihSeedLama = info.terakhir_diperbarui === '[TANGGAL]';
        const tampil = masihSeedLama
          ? false
          : Boolean(info.tampilkan_pita_contoh);
        setAktifDariPengaturan(tampil);
        try {
          localStorage.setItem(
            KUNCI_STORAGE_PITA_CONTOH,
            tampil ? 'true' : 'false',
          );
        } catch {
          // Abaikan pembatasan localStorage
        }
      })
      .catch(() => {
        // Pertahankan nilai awal bila pembacaan jaringan gagal
      });

    return () => {
      dibatalkan = true;
    };
  }, []);

  if (!SHOW_DUMMY_LABEL || !aktifDariPengaturan || ditutupSesiIni) {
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
            Sebagian informasi masih menggunakan data sementara hingga proses
            verifikasi Pemerintah Desa Tanjungsari selesai.
          </span>
        </p>

        <button
          type="button"
          onClick={() => setDitutupSesiIni(true)}
          aria-label="Sembunyikan pemberitahuan"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded border border-border-subtle bg-surface px-2 text-xs font-medium text-content transition-colors hover:bg-surface-muted"
        >
          <FontAwesomeIcon icon={faXmark} className="h-3 w-3" aria-hidden="true" />
          <span className="hidden sm:inline">Tutup</span>
        </button>
      </div>
    </div>
  );
}
