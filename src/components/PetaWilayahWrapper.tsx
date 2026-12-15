import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapLocationDot, faSpinner } from '@fortawesome/free-solid-svg-icons';
import type { PetaWilayahLeafletProps } from './PetaWilayahLeaflet';

const PetaWilayahLeafletLazy = lazy(() => import('./PetaWilayahLeaflet'));

interface PetaWilayahWrapperProps extends PetaWilayahLeafletProps {
  /**
   * Jika true (misal di bagian bawah Beranda), chunk Leaflet & tile peta baru diunduh
   * saat section mendekati area pandang layar agar muat awal halaman tetap sangat ringan.
   */
  tundaHinggaTerlihat?: boolean;
}

export default function PetaWilayahWrapper({
  tundaHinggaTerlihat = false,
  ...propsPeta
}: PetaWilayahWrapperProps) {
  const [siapDimuat, setSiapDimuat] = useState(!tundaHinggaTerlihat);
  const refPembungkus = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (siapDimuat) {
      return;
    }

    const elemen = refPembungkus.current;
    if (!elemen || typeof IntersectionObserver === 'undefined') {
      setSiapDimuat(true);
      return;
    }

    const pengamat = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSiapDimuat(true);
          pengamat.disconnect();
        }
      },
      { rootMargin: '260px 0px' },
    );

    pengamat.observe(elemen);
    return () => {
      pengamat.disconnect();
    };
  }, [siapDimuat]);

  const kelasTinggiKerangka = propsPeta.modeRingkas
    ? 'min-h-[340px] sm:min-h-[410px]'
    : 'min-h-[420px] sm:min-h-[540px]';

  return (
    <div ref={refPembungkus}>
      {!siapDimuat ? (
        <div
          className={`card-surface flex w-full flex-col items-center justify-center gap-3 rounded-md p-6 text-center ${kelasTinggiKerangka}`}
        >
          <FontAwesomeIcon
            icon={faMapLocationDot}
            className="h-6 w-6 text-primary-text"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-content">
            Menyiapkan peta wilayah Desa Tanjungsari...
          </p>
          <button
            type="button"
            onClick={() => setSiapDimuat(true)}
            className="inline-flex min-h-[40px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
          >
            Muat peta sekarang
          </button>
        </div>
      ) : (
        <Suspense
          fallback={
            <div
              role="status"
              className={`card-surface flex w-full flex-col items-center justify-center gap-2.5 rounded-md p-6 text-center text-sm font-semibold text-content-muted ${kelasTinggiKerangka}`}
            >
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-5 w-5 animate-spin text-primary-text"
                aria-hidden="true"
              />
              <span>Memuat peta interaktif Desa Tanjungsari...</span>
            </div>
          }
        >
          <PetaWilayahLeafletLazy {...propsPeta} />
        </Suspense>
      )}
    </div>
  );
}
