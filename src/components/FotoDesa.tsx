import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage } from '@fortawesome/free-solid-svg-icons';
import { SHOW_DUMMY_LABEL } from '../lib/config';

interface FotoDesaProps {
  src: string | null | undefined;
  alt: string;
  width?: number;
  height?: number;
  aspectClass?: string;
  prioritasUtama?: boolean;
  labelPlaceholder?: string;
  className?: string;
  zoomSaatHover?: boolean;
}

/**
 * Menampilkan gambar dengan rasio aspek terkunci (mencegah CLS),
 * lazy loading standar, label ilustrasi contoh bila aktif,
 * serta fallback rapi jika foto belum ada atau gagal dimuat.
 */
export default function FotoDesa({
  src,
  alt,
  width = 960,
  height = 640,
  aspectClass = 'aspect-[16/10]',
  prioritasUtama = false,
  labelPlaceholder = 'Foto sedang dalam tahap pengumpulan',
  className = '',
  zoomSaatHover = false,
}: FotoDesaProps) {
  const [gagalMuat, setGagalMuat] = useState(false);
  const tampilkanGambar = Boolean(src) && !gagalMuat;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-subtle ${aspectClass} ${className}`}
    >
      {tampilkanGambar ? (
        <>
          <img
            src={src ?? undefined}
            alt={alt}
            width={width}
            height={height}
            loading={prioritasUtama ? 'eager' : 'lazy'}
            decoding={prioritasUtama ? 'sync' : 'async'}
            fetchPriority={prioritasUtama ? 'high' : 'auto'}
            onError={() => setGagalMuat(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              zoomSaatHover ? 'group-hover:scale-[1.04]' : ''
            }`}
          />
          {SHOW_DUMMY_LABEL && (
            <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/65 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
              <FontAwesomeIcon
                icon={faImage}
                className="h-3 w-3"
                aria-hidden="true"
              />
              <span>Ilustrasi contoh</span>
            </span>
          )}
        </>
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
            <FontAwesomeIcon
              icon={faImage}
              className="h-5 w-5"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 text-sm font-medium text-content-muted">
            {labelPlaceholder}
          </p>
        </div>
      )}
    </div>
  );
}
