export type JenisIdentitasHalaman =
  | 'profil'
  | 'perangkat'
  | 'lembaga'
  | 'berita'
  | 'surat'
  | 'kontak'
  | 'peta'
  | 'statistik'
  | 'umkm'
  | 'wisata';

interface KepalaHalamanProps {
  kicker: string;
  judul: string;
  deskripsi: string;
  identitas: JenisIdentitasHalaman;
}

function VektorIdentitas({
  jenis,
  className = '',
}: {
  jenis: JenisIdentitasHalaman;
  className?: string;
}) {
  switch (jenis) {
    case 'berita':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Lipatan belakang koran */}
          <path
            d="M124 26H138C140.2 26 142 27.8 142 30V86C142 90.4 138.4 94 134 94H124V26Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Halaman utama koran */}
          <path
            d="M22 20C22 17.8 23.8 16 26 16H120C122.2 16 124 17.8 124 20V86C124 90.4 127.6 94 132 94H30C25.6 94 22 90.4 22 86V20Z"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Kepala koran / Masthead */}
          <line
            x1="34"
            y1="28"
            x2="112"
            y2="28"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="34"
            y1="34"
            x2="112"
            y2="34"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Kotak foto berita utama */}
          <rect
            x="34"
            y="42"
            width="36"
            height="26"
            rx="2"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M38 63L47 54L54 60L60 55L66 63"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Kolom judul & teks samping */}
          <line
            x1="78"
            y1="45"
            x2="112"
            y2="45"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="53"
            x2="112"
            y2="53"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="60"
            x2="108"
            y2="60"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="67"
            x2="100"
            y2="67"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Kolom bawah koran */}
          <line
            x1="34"
            y1="77"
            x2="70"
            y2="77"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="34"
            y1="83"
            x2="64"
            y2="83"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="77"
            x2="112"
            y2="77"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="78"
            y1="83"
            x2="104"
            y2="83"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'profil':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          <line
            x1="14"
            y1="92"
            x2="146"
            y2="92"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Atap Joglo Balai Desa */}
          <path
            d="M46 48L80 22L114 48H46Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M32 55L46 48H114L128 55H32Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Pilar & Pintu */}
          <path
            d="M44 55V92M62 55V92M98 55V92M116 55V92"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x="72"
            y="66"
            width="16"
            height="26"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Tiang Bendera */}
          <path
            d="M136 92V34"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <rect
            x="136"
            y="35"
            width="12"
            height="8"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          {/* Pohon Desa */}
          <circle
            cx="23"
            cy="68"
            r="9"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <line
            x1="23"
            y1="77"
            x2="23"
            y2="92"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'perangkat':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Kotak Pimpinan Puncak */}
          <rect
            x="54"
            y="14"
            width="52"
            height="22"
            rx="2"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <line
            x1="64"
            y1="25"
            x2="96"
            y2="25"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Garis Penghubung Tengah */}
          <line
            x1="80"
            y1="36"
            x2="80"
            y2="46"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect
            x="58"
            y="46"
            width="44"
            height="18"
            rx="2"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line
            x1="67"
            y1="55"
            x2="93"
            y2="55"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Cabang 3 Unit Bawah */}
          <path
            d="M80 64V74M32 74H128M32 74V80M80 74V80M128 74V80"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="16"
            y="80"
            width="32"
            height="18"
            rx="2"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="64"
            y="80"
            width="32"
            height="18"
            rx="2"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="112"
            y="80"
            width="32"
            height="18"
            rx="2"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'lembaga':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Lingkaran Sinergi Lembaga */}
          <circle
            cx="80"
            cy="56"
            r="34"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          {/* Inti Musyawarah Desa */}
          <rect
            x="64"
            y="42"
            width="32"
            height="28"
            rx="3"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M72 53H88M72 59H84"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Simpul Lembaga Masyarakat */}
          <line x1="80" y1="26" x2="80" y2="42" stroke="currentColor" strokeWidth="1.4" />
          <line x1="80" y1="70" x2="80" y2="86" stroke="currentColor" strokeWidth="1.4" />
          <line x1="44" y1="56" x2="64" y2="56" stroke="currentColor" strokeWidth="1.4" />
          <line x1="96" y1="56" x2="116" y2="56" stroke="currentColor" strokeWidth="1.4" />

          <circle
            cx="80"
            cy="20"
            r="7"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="80"
            cy="92"
            r="7"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="36"
            cy="56"
            r="8"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="124"
            cy="56"
            r="8"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'surat':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Lembar Arsip Belakang */}
          <rect
            x="40"
            y="20"
            width="64"
            height="78"
            rx="2"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          {/* Lembar Surat Utama */}
          <path
            d="M50 14H98L114 30V92C114 93.1 113.1 94 112 94H50C48.9 94 48 93.1 48 92V16C48 14.9 48.9 14 50 14Z"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Lipatan Sudut */}
          <path
            d="M98 14V30H114"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Kop & Baris Persyaratan */}
          <line
            x1="58"
            y1="28"
            x2="88"
            y2="28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M58 43L61 46L66 40M72 44H102"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M58 56L61 59L66 53M72 57H102"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="58"
            y1="70"
            x2="86"
            y2="70"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Stempel Resmi */}
          <circle
            cx="98"
            cy="78"
            r="9"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="98"
            cy="78"
            r="5"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.1"
          />
        </svg>
      );

    case 'kontak':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Bingkai Peta Lokasi */}
          <rect
            x="24"
            y="24"
            width="82"
            height="66"
            rx="3"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M24 48H106M54 24V90"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="1.3"
          />
          {/* Pin Lokasi Balai Desa */}
          <path
            d="M74 67C74 67 86 55.2 86 46.5C86 39.9 80.6 34.5 74 34.5C67.4 34.5 62 39.9 62 46.5C62 55.2 74 67 74 67Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="74" cy="46.5" r="3.5" fill="currentColor" />
          {/* Kartu Pesan / Kontak */}
          <rect
            x="92"
            y="54"
            width="46"
            height="34"
            rx="2"
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M94 57L115 72L136 57"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'peta':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Lipatan Peta 3 Panel */}
          <path
            d="M22 24L58 16L102 26L138 18V86L102 94L58 84L22 92V24Z"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M58 16V84M102 26V94"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.3"
          />
          {/* Poligon Batas Desa */}
          <path
            d="M42 48L68 34L98 40L114 60L88 74L50 68L42 48Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
          {/* Kompas Utara */}
          <circle
            cx="124"
            cy="36"
            r="8"
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M124 30L126.5 38L124 36.5L121.5 38L124 30Z" fill="currentColor" />
        </svg>
      );

    case 'statistik':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          <line
            x1="22"
            y1="90"
            x2="138"
            y2="90"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Batang Grafik */}
          <rect
            x="30"
            y="62"
            width="16"
            height="28"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="54"
            y="44"
            width="16"
            height="46"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="78"
            y="30"
            width="16"
            height="60"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {/* Diagram Lingkaran */}
          <circle
            cx="120"
            cy="42"
            r="18"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M120 24V42L134 52"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'umkm':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Kanopi Gerai UMKM */}
          <path
            d="M30 24H130L138 42H22L30 24Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M54 24L50 42M80 24V42M106 24L110 42"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.3"
          />
          {/* Badan Etalase */}
          <rect
            x="32"
            y="42"
            width="96"
            height="48"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          {/* Motif Anyaman / Produk Lokal */}
          <rect
            x="46"
            y="54"
            width="28"
            height="24"
            rx="2"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M46 66H74M60 54V78"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          <line
            x1="86"
            y1="58"
            x2="114"
            y2="58"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="86"
            y1="66"
            x2="108"
            y2="66"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="90"
            x2="140"
            y2="90"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'wisata':
      return (
        <svg
          viewBox="0 0 160 112"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none select-none ${className}`}
        >
          {/* Matahari Pagi */}
          <circle
            cx="116"
            cy="32"
            r="11"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          {/* Bukit & Lanskap Alam */}
          <path
            d="M18 88L54 44L84 74L106 54L142 88H18Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Aliran Sungai / Jalur Wisata */}
          <path
            d="M72 88C76 80 86 78 92 88"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="14"
            y1="88"
            x2="146"
            y2="88"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export default function KepalaHalaman({
  kicker,
  judul,
  deskripsi,
  identitas,
}: KepalaHalamanProps) {
  return (
    <section className="bg-pattern-anyaman border-b border-border-subtle bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <div className="min-w-0 max-w-2xl">
            <div className="flex items-center justify-between gap-4">
              <p className="kicker-editorial">{kicker}</p>
              {/* Atribut Identitas Ringkas di Layar HP (tanpa menambah tinggi halaman) */}
              <div className="rounded border border-border-subtle bg-surface/90 px-1.5 py-1 sm:hidden">
                <VektorIdentitas
                  jenis={identitas}
                  className="h-10 w-14 text-primary-text"
                />
              </div>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-content sm:mt-2.5 sm:text-4xl lg:text-[2.6rem]">
              {judul}
            </h1>
            <p className="mt-2.5 max-w-[64ch] text-[15px] leading-[1.68] text-content-muted sm:mt-3 sm:text-lg">
              {deskripsi}
            </p>
          </div>

          {/* Atribut Identitas Vektor Garis di Tablet & Desktop */}
          <div className="hidden shrink-0 rounded-md border border-border-subtle bg-surface/90 px-4 py-3 shadow-xs sm:block lg:px-5 lg:py-3.5">
            <VektorIdentitas
              jenis={identitas}
              className="h-22 w-32 text-primary-text lg:h-26 lg:w-38"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
