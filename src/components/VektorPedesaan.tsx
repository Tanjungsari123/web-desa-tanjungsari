interface VektorProps {
  className?: string;
}

/**
 * Ilustrasi vektor garis bersih: panorama terasering sawah, perbukitan Priangan,
 * pohon kelapa, dan siluet atap Balai Desa bergaya Sunda (Julang Ngapak).
 */
export function VektorLanskapSawah({ className = '' }: VektorProps) {
  return (
    <svg
      viewBox="0 0 640 130"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Siluet Perbukitan Belakang */}
      <path
        d="M0 88C78 52 145 36 225 64C305 92 372 28 468 48C536 62 590 50 640 34V130H0V88Z"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M0 88C78 52 145 36 225 64C305 92 372 28 468 48C536 62 590 50 640 34"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.5"
      />

      {/* Siluet Atap Balai Desa (Julang Ngapak Sunda) */}
      <g
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M442 74L472 52L502 74" />
        <path d="M432 78L446 72H498L512 78Z" fill="currentColor" fillOpacity="0.08" />
        <path d="M446 78V102H498V78" />
        <path d="M466 102V86H478V102" />
        <path d="M454 85H460V92H454Z" />
        <path d="M484 85H490V92H484Z" />
      </g>

      {/* Pohon Kelapa & Pepohonan Desa */}
      <g stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.4" strokeLinecap="round">
        <path d="M124 96C123 82 125 70 129 60" />
        <path d="M129 60C121 56 113 59 109 64" />
        <path d="M129 60C124 52 117 49 111 51" />
        <path d="M129 60C136 53 144 53 149 58" />
        <path d="M129 60C137 58 143 62 146 68" />

        <path d="M532 100C533 88 531 77 528 68" />
        <path d="M528 68C521 64 514 66 510 71" />
        <path d="M528 68C534 62 542 63 546 68" />
      </g>

      {/* Garis Terasering Sawah Bertingkat */}
      <path
        d="M0 104C110 92 215 112 330 98C445 84 545 106 640 96"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.4"
      />
      <path
        d="M0 116C135 106 250 124 385 112C490 103 575 118 640 113"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      <path
        d="M35 102L58 115M150 103L175 118M275 102L295 117M405 97L420 111"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.1"
      />
    </svg>
  );
}

/**
 * Ilustrasi vektor arsitektural Balai Desa & Pohon untuk status halaman kosong / tahap pengembangan.
 */
export function VektorBalaiDesa({ className = '' }: VektorProps) {
  return (
    <svg
      viewBox="0 0 180 96"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Garis Tanah */}
      <path
        d="M12 82H168"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Atap Bertingkat Balai Desa */}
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
      {/* Dinding & Pilar */}
      <path
        d="M50 50V82M130 50V82M68 50V82M112 50V82"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Pintu Tengah */}
      <rect
        x="82"
        y="60"
        width="16"
        height="22"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Tiang Bendera Kecil */}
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
      {/* Pepohonan Kiri */}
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
