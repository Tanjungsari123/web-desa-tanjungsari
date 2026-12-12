import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleExclamation,
  faInbox,
  faRotateRight,
} from '@fortawesome/free-solid-svg-icons';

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
      className={`rounded-2xl border p-7 text-center sm:p-10 ${
        apakahGagal
          ? 'border-status-error-border bg-status-error-bg text-content'
          : 'card-surface text-content'
      }`}
    >
      <div className="mx-auto flex max-w-md flex-col items-center gap-3.5">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            apakahGagal
              ? 'bg-surface text-status-error-text border border-status-error-border'
              : 'bg-primary-soft text-primary-text'
          }`}
        >
          <FontAwesomeIcon
            icon={apakahGagal ? faCircleExclamation : faInbox}
            className="h-5 w-5"
            aria-hidden="true"
          />
        </div>

        <p className="text-base font-medium leading-relaxed text-content">
          {pesan}
        </p>

        {onMuatUlang && (
          <button
            type="button"
            onClick={onMuatUlang}
            className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-base font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faRotateRight}
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
            <span>Muat ulang</span>
          </button>
        )}
      </div>
    </div>
  );
}
