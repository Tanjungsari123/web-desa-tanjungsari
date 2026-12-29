import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';

interface InputDaftarTeksProps {
  label: string;
  keterangan?: string;
  nilai: string[];
  onChange: (daftarBaru: string[]) => void;
  placeholder?: string;
  labelTambah?: string;
  className?: string;
}

/**
 * Input daftar berbutir baris-demi-baris ramah perangkat desa
 * (tanpa perlu menulis format JSON atau pemisah khusus).
 */
export default function InputDaftarTeks({
  label,
  keterangan,
  nilai,
  onChange,
  placeholder = 'Tulis rincian poin di sini...',
  labelTambah = 'Tambah poin',
  className = '',
}: InputDaftarTeksProps) {
  const daftar = nilai.length > 0 ? nilai : [''];

  const ubahBaris = (indeks: number, teks: string) => {
    const salinan = [...daftar];
    salinan[indeks] = teks;
    onChange(salinan);
  };

  const tambahBaris = () => {
    onChange([...daftar, '']);
  };

  const hapusBaris = (indeks: number) => {
    if (daftar.length <= 1) {
      onChange(['']);
      return;
    }
    onChange(daftar.filter((_, idx) => idx !== indeks));
  };

  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <div>
        <p className="text-sm font-bold text-content">{label}</p>
        {keterangan && (
          <p className="mt-0.5 text-xs text-content-muted">{keterangan}</p>
        )}
      </div>

      <div className="space-y-2">
        {daftar.map((butir, indeks) => (
          <div key={indeks} className="flex items-start gap-2">
            <span className="font-editorial flex h-10 w-8 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-xs font-bold text-primary-text">
              {String(indeks + 1).padStart(2, '0')}
            </span>

            <input
              type="text"
              value={butir}
              onChange={(e) => ubahBaris(indeks, e.target.value)}
              placeholder={placeholder}
              aria-label={`${label} poin ${indeks + 1}`}
              className="min-h-[40px] min-w-0 flex-1 rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content placeholder:text-content-muted focus:border-primary"
            />

            <button
              type="button"
              onClick={() => hapusBaris(indeks)}
              aria-label={`Hapus poin ${indeks + 1}`}
              title="Hapus baris ini"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface text-content-muted transition-colors hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-text"
            >
              <FontAwesomeIcon
                icon={faTrash}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-1">
        <button
          type="button"
          onClick={tambahBaris}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
        >
          <FontAwesomeIcon
            icon={faPlus}
            className="h-3 w-3 text-primary-text"
            aria-hidden="true"
          />
          <span>{labelTambah}</span>
        </button>
      </div>
    </div>
  );
}
