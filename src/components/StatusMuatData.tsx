import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleExclamation,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons';
import { VektorBalaiDesa } from './VektorPedesaan';

interface StatusMuatDataProps {
  jenis: 'kosong' | 'gagal';
  pesan: string;
  onMuatUlang?: () => void;
}

export default function StatusMuatData({
  jenis,
  pesan,
  onMuatUlang,
}: StatusMuatDataProps) {
  const apakahGagal = jenis === 'gagal';

  return (
    <div
      role={apakahGagal ? 'alert' : 'status'}
      className={`rounded-md border p-7 text-center sm:p-10 ${
        apakahGagal
          ? 'border-status-error-border bg-status-error-bg text-content'
          : 'card-surface text-content'
      }`}
    >
      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
        {apakahGagal ? (
          <FontAwesomeIcon
            icon={faCircleExclamation}
            className="h-6 w-6 text-status-error-text"
            aria-hidden="true"
          />
        ) : (
          <VektorBalaiDesa className="h-20 w-36 text-primary-text" />
        )}

        <p className="text-base font-medium leading-relaxed text-content">
          {pesan}
        </p>

        {onMuatUlang && (
          <button
            type="button"
            onClick={onMuatUlang}
            className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faRotateRight}
              className="h-3.5 w-3.5 text-primary-text"
              aria-hidden="true"
            />
            <span>Muat ulang</span>
          </button>
        )}
      </div>
    </div>
  );
}
