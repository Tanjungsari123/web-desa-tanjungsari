import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';

interface PagerProps {
  halaman: number;
  totalHalaman: number;
  onUbahHalaman: (halaman: number) => void;
  dari: number;
  sampai: number;
  total: number;
  labelItem?: string;
  labelNavigasi?: string;
}

function susunNomorHalaman(
  halaman: number,
  totalHalaman: number,
): (number | 'ellipsis')[] {
  if (totalHalaman <= 7) {
    return Array.from({ length: totalHalaman }, (_, indeks) => indeks + 1);
  }

  const daftar: (number | 'ellipsis')[] = [1];
  const awal = Math.max(2, halaman - 1);
  const akhir = Math.min(totalHalaman - 1, halaman + 1);

  if (awal > 2) daftar.push('ellipsis');
  for (let nomor = awal; nomor <= akhir; nomor += 1) {
    daftar.push(nomor);
  }
  if (akhir < totalHalaman - 1) daftar.push('ellipsis');
  daftar.push(totalHalaman);

  return daftar;
}

export default function Pager({
  halaman,
  totalHalaman,
  onUbahHalaman,
  dari,
  sampai,
  total,
  labelItem = 'item',
  labelNavigasi = 'Navigasi halaman',
}: PagerProps) {
  if (total === 0) return null;

  const kelasTombol =
    'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45';
  const kelasTombolBiasa =
    'border-border-subtle bg-surface text-content hover:border-border-strong hover:bg-surface-subtle';

  return (
    <nav
      aria-label={labelNavigasi}
      className="flex select-none flex-col gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs font-medium text-content-muted sm:text-sm">
        Menampilkan{' '}
        <strong className="font-bold text-content">
          {dari}&ndash;{sampai}
        </strong>{' '}
        dari <strong className="font-bold text-content">{total}</strong>{' '}
        {labelItem}
      </p>

      {totalHalaman > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUbahHalaman(halaman - 1)}
            disabled={halaman <= 1}
            aria-label="Halaman sebelumnya"
            className={`${kelasTombol} ${kelasTombolBiasa}`}
          >
            <FontAwesomeIcon
              icon={faChevronLeft}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span className="ml-1.5 hidden sm:inline">Sebelumnya</span>
          </button>

          {susunNomorHalaman(halaman, totalHalaman).map((butir, indeks) =>
            butir === 'ellipsis' ? (
              <span
                key={`titik-${indeks}`}
                aria-hidden="true"
                className="px-1 text-sm text-content-muted"
              >
                &hellip;
              </span>
            ) : (
              <button
                key={butir}
                type="button"
                onClick={() => onUbahHalaman(butir)}
                aria-label={`Halaman ${butir}`}
                aria-current={butir === halaman ? 'page' : undefined}
                className={`${kelasTombol} ${
                  butir === halaman
                    ? 'border-primary bg-primary text-primary-foreground'
                    : kelasTombolBiasa
                }`}
              >
                {butir}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onUbahHalaman(halaman + 1)}
            disabled={halaman >= totalHalaman}
            aria-label="Halaman berikutnya"
            className={`${kelasTombol} ${kelasTombolBiasa}`}
          >
            <span className="mr-1.5 hidden sm:inline">Berikutnya</span>
            <FontAwesomeIcon
              icon={faChevronRight}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </nav>
  );
}
