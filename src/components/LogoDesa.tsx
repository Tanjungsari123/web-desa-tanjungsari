interface LogoDesaProps {
  variant?: 'default' | 'footer';
  className?: string;
}

/**
 * Monogram vektor sementara "DT" (Desa Tanjungsari).
 * Siap diganti elemen <img> saat file logo resmi desa tersedia.
 */
export default function LogoDesa({
  variant = 'default',
  className = '',
}: LogoDesaProps) {
  const adalahFooter = variant === 'footer';

  return (
    <div
      aria-hidden="true"
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform ${
        adalahFooter
          ? 'border-white/20 bg-white/10 text-white'
          : 'border-primary/25 bg-primary text-primary-foreground shadow-xs'
      } ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-7 w-7"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="34"
          height="34"
          rx="8"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M11 27.5V12.5h4.8c4.4 0 7.1 2.7 7.1 7.5s-2.7 7.5-7.1 7.5H11Zm3.4-3h1.4c2.4 0 3.6-1.6 3.6-4.5s-1.2-4.5-3.6-4.5h-1.4v9Z"
          fill="currentColor"
        />
        <path
          d="M25.6 27.5V15.4h-3.4v-2.9h10.2v2.9H29v12.1h-3.4Z"
          fill="currentColor"
          fillOpacity="0.86"
        />
      </svg>
    </div>
  );
}
