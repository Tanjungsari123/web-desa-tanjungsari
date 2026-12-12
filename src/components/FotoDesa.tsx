import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage } from '@fortawesome/free-solid-svg-icons';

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
 * Komponen gambar bersudut tegas (micro-radius) dengan rasio aspek terkunci,
 * lazy loading standar, serta fallback bersih bila foto belum tersedia.
 */
export default function FotoDesa({
  src,
  alt,
  width = 720,
  height = 480,
  aspectClass = 'aspect-[16/10]',
  prioritasUtama = false,
  labelPlaceholder = 'Dokumentasi foto belum tersedia',
  className = '',
  zoomSaatHover = false,
}: FotoDesaProps) {
  const [gagalMuat, setGagalMuat] = useState(false);
  const tampilkanGambar = Boolean(src) && !gagalMuat;

  return (
    <div
      className={`relative overflow-hidden rounded border border-border-subtle bg-surface-subtle ${aspectClass} ${className}`}
    >
      {tampilkanGambar ? (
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
            zoomSaatHover ? 'group-hover:scale-[1.03]' : ''
          }`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center p-5 text-center"
        >
          <FontAwesomeIcon
            icon={faImage}
            className="h-5 w-5 text-content-muted"
            aria-hidden="true"
          />
          <p className="mt-2 text-xs font-medium text-content-muted">
            {labelPlaceholder}
          </p>
        </div>
      )}
    </div>
  );
}
