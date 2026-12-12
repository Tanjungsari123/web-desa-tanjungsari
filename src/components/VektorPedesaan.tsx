interface VektorProps {
  className?: string;
}

/**
 * Ilustrasi vektor arsitektural Balai Desa & Pohon untuk status halaman kosong / tahap persiapan.
 */
export function VektorBalaiDesa({ className = '' }: VektorProps) {
  return (
    <svg
      viewBox="0 0 180 96"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M12 82H168"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M52 44L90 18L128 44H52Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M40 50L52 44H128L140 50H40Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M50 50V82M130 50V82M68 50V82M112 50V82"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="82"
        y="60"
        width="16"
        height="22"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M148 82V34" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" />
      <rect
        x="148"
        y="35"
        width="12"
        height="8"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <circle
        cx="28"
        cy="60"
        r="10"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <path d="M28 70V82" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
    </svg>
  );
}
