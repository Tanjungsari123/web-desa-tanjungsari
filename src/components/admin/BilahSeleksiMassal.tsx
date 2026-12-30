import { useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckDouble,
  faTrash,
  faXmark,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';

export interface AksiTambahanMassal {
  label: string;
  ikon: IconDefinition;
  onClick: () => void;
  disabled?: boolean;
}

interface CheckboxItemAdminProps {
  checked: boolean;
  onChange: () => void;
  labelAria: string;
  className?: string;
}

/**
 * Kotak centang ergonomis (ramah sentuhan >= 36px) untuk memilih baris/kartu data di Admin.
 */
export function CheckboxItemAdmin({
  checked,
  onChange,
  labelAria,
  className = '',
}: CheckboxItemAdminProps) {
  return (
    <label
      className={`inline-flex min-h-[36px] min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
        checked
          ? 'border-primary bg-primary/10'
          : 'border-border-strong bg-surface hover:bg-surface-subtle'
      } ${className}`.trim()}
      title={labelAria}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={labelAria}
        className="h-4 w-4 cursor-pointer accent-primary"
      />
    </label>
  );
}

interface BilahSeleksiMassalProps {
  jumlahTerpilih: number;
  jumlahTampil: number;
  jumlahTersaring: number;
  satuan: string;
  semuaTampilTerpilih: boolean;
  sebagianTampilTerpilih: boolean;
  semuaTersaringTerpilih: boolean;
  sedangMemproses?: boolean;
  onToggleSemuaTampil: () => void;
  onPilihSemuaTersaring: () => void;
  onBersihkanSeleksi: () => void;
  onHapusTerpilih: () => void;
  aksiTambahan?: AksiTambahanMassal[];
}

/**
 * Bilah kontrol pilih banyak data (Select / Select All) beserta tombol aksi massal.
 */
export default function BilahSeleksiMassal({
  jumlahTerpilih,
  jumlahTampil,
  jumlahTersaring,
  satuan,
  semuaTampilTerpilih,
  sebagianTampilTerpilih,
  semuaTersaringTerpilih,
  sedangMemproses = false,
  onToggleSemuaTampil,
  onPilihSemuaTersaring,
  onBersihkanSeleksi,
  onHapusTerpilih,
  aksiTambahan = [],
}: BilahSeleksiMassalProps) {
  const refCheckboxMaster = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (refCheckboxMaster.current) {
      refCheckboxMaster.current.indeterminate = sebagianTampilTerpilih;
    }
  }, [sebagianTampilTerpilih]);

  if (jumlahTampil === 0 && jumlahTerpilih === 0) {
    return null;
  }

  const adaHalamanLain = jumlahTersaring > jumlahTampil;
  const labelPilihMaster = adaHalamanLain
    ? `Pilih halaman ini (${jumlahTampil})`
    : `Pilih semua (${jumlahTersaring})`;

  return (
    <div
      role="region"
      aria-label={`Kontrol pemilihan massal ${satuan}`}
      className={`flex flex-col gap-3 rounded-md border px-3.5 py-2.5 transition-colors sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4 ${
        jumlahTerpilih > 0
          ? 'border-primary bg-surface-subtle shadow-xs'
          : 'border-border-subtle bg-surface'
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex min-h-[36px] cursor-pointer select-none items-center gap-2.5 text-xs font-bold text-content sm:text-sm">
          <input
            ref={refCheckboxMaster}
            type="checkbox"
            checked={semuaTampilTerpilih}
            onChange={onToggleSemuaTampil}
            disabled={sedangMemproses || jumlahTampil === 0}
            className="h-4 w-4 cursor-pointer accent-primary"
          />
          <span>{labelPilihMaster}</span>
        </label>

        {jumlahTerpilih > 0 && (
          <span className="inline-flex items-center rounded border border-primary/30 bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
            {jumlahTerpilih} {satuan} dipilih
          </span>
        )}

        {adaHalamanLain &&
          semuaTampilTerpilih &&
          !semuaTersaringTerpilih && (
            <button
              type="button"
              onClick={onPilihSemuaTersaring}
              disabled={sedangMemproses}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded border border-border-strong bg-surface px-2.5 py-1 text-xs font-semibold text-primary-text transition-colors hover:bg-surface-muted disabled:opacity-50"
            >
              <FontAwesomeIcon
                icon={faCheckDouble}
                className="h-3 w-3"
                aria-hidden="true"
              />
              <span>
                Pilih semua {jumlahTersaring} {satuan}
              </span>
            </button>
          )}
      </div>

      {jumlahTerpilih > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-2.5 sm:border-t-0 sm:pt-0">
          {aksiTambahan.map((aksi) => (
            <button
              key={aksi.label}
              type="button"
              onClick={aksi.onClick}
              disabled={sedangMemproses || aksi.disabled}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content transition-colors hover:bg-surface-muted disabled:opacity-50"
            >
              <FontAwesomeIcon
                icon={aksi.ikon}
                className="h-3.5 w-3.5 text-primary-text"
                aria-hidden="true"
              />
              <span>{aksi.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={onHapusTerpilih}
            disabled={sedangMemproses}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-1.5 text-xs font-semibold text-status-error-text transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <FontAwesomeIcon
              icon={faTrash}
              className="h-3 w-3"
              aria-hidden="true"
            />
            <span>Hapus Terpilih ({jumlahTerpilih})</span>
          </button>

          <button
            type="button"
            onClick={onBersihkanSeleksi}
            disabled={sedangMemproses}
            className="inline-flex min-h-[36px] items-center gap-1 rounded border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-content-muted transition-colors hover:border-border-strong hover:text-content disabled:opacity-50"
          >
            <FontAwesomeIcon
              icon={faXmark}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Batal</span>
          </button>
        </div>
      )}
    </div>
  );
}
