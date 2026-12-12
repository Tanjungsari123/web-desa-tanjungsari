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
      className={`rounded-2xl border p-6 text-center sm:p-8 ${
        apakahGagal
          ? 'border-accent/40 bg-accent/5 text-content'
          : 'border-border-subtle bg-white text-content'
      }`}
    >
      <div className="mx-auto flex max-w-md flex-col items-center gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            apakahGagal
              ? 'bg-accent/15 text-accent-dark'
              : 'bg-primary-light text-primary'
          }`}
        >
          <FontAwesomeIcon
            icon={apakahGagal ? faCircleExclamation : faInbox}
            className="h-5 w-5"
            aria-hidden="true"
          />
        </div>

        <p className="text-base font-medium text-content">{pesan}</p>

        {onMuatUlang && (
          <button
            type="button"
            onClick={onMuatUlang}
            className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-primary bg-white px-4 py-2 text-base font-semibold text-primary transition-colors hover:bg-primary-light"
          >
            <FontAwesomeIcon
              icon={faRotateRight}
              className="h-4 w-4"
              aria-hidden="true"
            />
            <span>Muat ulang</span>
          </button>
        )}
      </div>
    </div>
  );
}
