import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import FotoDesa from './FotoDesa';

const DAFTAR_POTENSI = [
  {
    kicker: 'Potensi Ekonomi',
    judul: 'UMKM Unggulan',
    deskripsi:
      'Anyaman bambu, gula aren, camilan olahan, dan hasil tani warga Desa Tanjungsari.',
    tujuan: '/umkm',
    foto: '/images/contoh/anyaman-tasikmalaya.webp',
    alt: 'Pengrajin menganyam bambu di Tasikmalaya',
    label: 'Lihat katalog UMKM',
  },
  {
    kicker: 'Potensi Alam & Budaya',
    judul: 'Wisata Desa',
    deskripsi:
      'Agrowisata hamparan sawah, tepian sungai, dan kampung edukasi anyaman tradisi.',
    tujuan: '/wisata',
    foto: '/images/contoh/sawah-tasikmalaya.webp',
    alt: 'Hamparan sawah di Tasikmalaya',
    label: 'Jelajahi wisata desa',
  },
];

export default function PotensiDesaSection() {
  return (
    <section
      aria-labelledby="judul-potensi-desa"
      className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mb-6 max-w-[65ch] sm:mb-8">
        <p className="kicker-editorial">Kenali Desa Kami</p>
        <h2
          id="judul-potensi-desa"
          className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
        >
          Potensi desa
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2">
        {DAFTAR_POTENSI.map((item) => (
          <Link
            key={item.tujuan}
            to={item.tujuan}
            className="card-surface group flex flex-row items-stretch overflow-hidden rounded-md transition-colors hover:border-border-strong sm:flex-col"
          >
            <div className="w-28 shrink-0 p-2.5 pr-0 sm:w-full sm:p-3 sm:pb-0">
              <FotoDesa
                src={item.foto}
                alt={item.alt}
                width={640}
                height={360}
                aspectClass="aspect-square sm:aspect-[16/9]"
                zoomSaatHover={true}
                className="w-full"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-5">
              <div>
                <p className="kicker-editorial">{item.kicker}</p>
                <h3 className="font-editorial mt-1 text-lg font-bold text-content transition-colors group-hover:text-primary-text sm:text-2xl">
                  {item.judul}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-content-muted sm:text-base">
                  {item.deskripsi}
                </p>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-2 text-xs font-bold text-primary-text sm:mt-4 sm:text-sm">
                <span>{item.label}</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-3 w-3 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
