import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faCircleExclamation,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import ModalDetail from '../ModalDetail';

export interface PesanNotifikasiAdmin {
  jenis: 'berhasil' | 'gagal';
  teks: string;
}

export function NotifikasiAdmin({
  pesan,
  onTutup,
}: {
  pesan: PesanNotifikasiAdmin | null;
  onTutup: () => void;
}) {
  if (!pesan) return null;

  const apakahBerhasil = pesan.jenis === 'berhasil';

  return (
    <div
      role={apakahBerhasil ? 'status' : 'alert'}
      className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm ${
        apakahBerhasil
          ? 'border-status-success-border bg-status-success-bg text-status-success-text'
          : 'border-status-error-border bg-status-error-bg text-status-error-text'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <FontAwesomeIcon
          icon={apakahBerhasil ? faCircleCheck : faCircleExclamation}
          className="mt-0.5 h-4 w-4 shrink-0"
          aria-hidden="true"
        />
        <span className="font-medium leading-relaxed">{pesan.teks}</span>
      </div>

      <button
        type="button"
        onClick={onTutup}
        aria-label="Tutup pemberitahuan"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded hover:bg-black/5"
      >
        <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

interface DialogKonfirmasiHapusProps {
  terbuka: boolean;
  judulItem: string;
  sedangMenghapus: boolean;
  onBatal: () => void;
  onKonfirmasi: () => void;
}

export function DialogKonfirmasiHapus({
  terbuka,
  judulItem,
  sedangMenghapus,
  onBatal,
  onKonfirmasi,
}: DialogKonfirmasiHapusProps) {
  return (
    <ModalDetail
      terbuka={terbuka}
      onTutup={sedangMenghapus ? () => {} : onBatal}
      kicker="Konfirmasi Penghapusan"
      judul="Hapus Data Ini?"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-md border border-status-warning-border bg-status-warning-bg p-4 text-sm text-status-warning-text">
          <FontAwesomeIcon
            icon={faTriangleExclamation}
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            Anda akan menghapus <strong>{judulItem}</strong> secara permanen
            dari website Desa Tanjungsari. Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onBatal}
            disabled={sedangMenghapus}
            className="inline-flex min-h-[44px] items-center justify-center rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKonfirmasi}
            disabled={sedangMenghapus}
            className="inline-flex min-h-[44px] items-center justify-center rounded border border-status-error-border bg-status-error-text px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {sedangMenghapus ? 'Menghapus...' : 'Ya, Hapus Permanen'}
          </button>
        </div>
      </div>
    </ModalDetail>
  );
}
