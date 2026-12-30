import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

interface ModalDetailProps {
  terbuka: boolean;
  onTutup: () => void;
  kicker?: string;
  judul: string;
  subjudul?: string;
  lebar?: 'standar' | 'lebar';
  children: ReactNode;
}

const SELEKTOR_FOKUS =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ModalDetail({
  terbuka,
  onTutup,
  kicker,
  judul,
  subjudul,
  lebar = 'standar',
  children,
}: ModalDetailProps) {
  const idJudul = useId();
  const refPanel = useRef<HTMLDivElement>(null);
  const refTombolTutup = useRef<HTMLButtonElement>(null);
  const refPemicuSebelumnya = useRef<HTMLElement | null>(null);
  const refOnTutup = useRef(onTutup);

  useEffect(() => {
    refOnTutup.current = onTutup;
  }, [onTutup]);

  useEffect(() => {
    if (!terbuka) {
      return;
    }

    refPemicuSebelumnya.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const overflowAwal = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const idFokus = window.requestAnimationFrame(() => {
      refTombolTutup.current?.focus();
    });

    const tanganiKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        refOnTutup.current();
        return;
      }

      if (event.key !== 'Tab' || !refPanel.current) {
        return;
      }

      const elemenFokus = Array.from(
        refPanel.current.querySelectorAll<HTMLElement>(SELEKTOR_FOKUS),
      );

      if (elemenFokus.length === 0) {
        event.preventDefault();
        return;
      }

      const elemenPertama = elemenFokus[0];
      const elemenTerakhir = elemenFokus[elemenFokus.length - 1];

      if (event.shiftKey && document.activeElement === elemenPertama) {
        event.preventDefault();
        elemenTerakhir.focus();
      } else if (!event.shiftKey && document.activeElement === elemenTerakhir) {
        event.preventDefault();
        elemenPertama.focus();
      }
    };

    document.addEventListener('keydown', tanganiKeyboard);

    return () => {
      window.cancelAnimationFrame(idFokus);
      document.removeEventListener('keydown', tanganiKeyboard);
      document.body.style.overflow = overflowAwal;
      refPemicuSebelumnya.current?.focus();
    };
  }, [terbuka]);

  if (!terbuka) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onTutup();
        }
      }}
    >
      <div
        ref={refPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        className={`card-elevated reveal-up relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-md ${
          lebar === 'lebar' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
      >
        {/* Kepala Modal */}
        <div className="bg-pattern-topo flex items-start justify-between gap-4 border-b border-border-subtle bg-surface px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            {kicker && <p className="kicker-editorial">{kicker}</p>}
            <h2
              id={idJudul}
              className="mt-1 break-words text-xl font-bold leading-snug text-content sm:text-2xl"
            >
              {judul}
            </h2>
            {subjudul && (
              <p className="mt-1 text-sm font-medium text-content-muted">
                {subjudul}
              </p>
            )}
          </div>

          <button
            ref={refTombolTutup}
            type="button"
            onClick={onTutup}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded border border-border-strong bg-surface px-3.5 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faXmark}
              className="h-4 w-4 text-content-muted"
              aria-hidden="true"
            />
            <span>Tutup</span>
          </button>
        </div>

        {/* Isi Modal */}
        <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
