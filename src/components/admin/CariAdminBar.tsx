import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';

interface CariAdminBarProps {
  nilai: string;
  onChange: (teksBaru: string) => void;
  placeholder: string;
  labelAria: string;
  jumlahHasil: number;
  jumlahTotal: number;
  satuan: string;
}

export default function CariAdminBar({
  nilai,
  onChange,
  placeholder,
  labelAria,
  jumlahHasil,
  jumlahTotal,
  satuan,
}: CariAdminBarProps) {
  const sedangMencari = nilai.trim().length > 0;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-md">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-content-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={nilai}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={labelAria}
          className="min-h-[42px] w-full rounded border border-border-strong bg-surface py-2 pr-9 pl-9 text-sm text-content placeholder:text-content-muted focus:border-primary"
        />
        {sedangMencari && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Hapus kata pencarian"
            className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-content-muted transition-colors hover:bg-surface-subtle hover:text-content"
          >
            <FontAwesomeIcon
              icon={faXmark}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <p className="text-xs font-medium text-content-muted">
        {sedangMencari ? (
          <>
            Menampilkan{' '}
            <strong className="font-bold text-content">{jumlahHasil}</strong>{' '}
            dari{' '}
            <strong className="font-bold text-content">{jumlahTotal}</strong>{' '}
            {satuan}
          </>
        ) : (
          <>
            Total{' '}
            <strong className="font-bold text-content">{jumlahTotal}</strong>{' '}
            {satuan}
          </>
        )}
      </p>
    </div>
  );
}
