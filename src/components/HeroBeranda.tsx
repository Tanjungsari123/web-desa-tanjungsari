import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileLines, faPhone } from '@fortawesome/free-solid-svg-icons';
import FotoDesa from './FotoDesa';
import { VektorLanskapSawah } from './VektorPedesaan';

interface HeroBerandaProps {
  deskripsi: string;
  fotoUrl?: string | null;
}

export default function HeroBeranda({ deskripsi, fotoUrl }: HeroBerandaProps) {
  return (
    <section className="bg-pattern-topo relative overflow-hidden border-b border-border-subtle bg-surface">
      {/* Ornamen Vektor Siluet Pedesaan di Tepi Bawah Hero */}
      <VektorLanskapSawah className="absolute right-0 bottom-0 w-[520px] max-w-full text-primary-text opacity-60 lg:w-[620px]" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Teks & Aksi */}
          <div className="min-w-0 lg:col-span-7">
            <p className="kicker-editorial">
              Pemerintah Desa Tanjungsari &bull; Kec. Sukaresik
            </p>

            <h1 className="mt-4 text-[clamp(2.1rem,4.4vw,3.4rem)] font-bold leading-[1.12] tracking-tight text-content">
              Selamat datang di Desa Tanjungsari
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-[1.7] text-content-muted sm:text-lg">
              {deskripsi}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/layanan-surat"
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded bg-primary px-6 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
              >
                <FontAwesomeIcon
                  icon={faFileLines}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Lihat syarat surat</span>
              </Link>

              <Link
                to="/kontak"
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded border border-border-strong bg-surface px-5 py-2.5 text-base font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
              >
                <FontAwesomeIcon
                  icon={faPhone}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span>Hubungi kantor desa</span>
              </Link>
            </div>
          </div>

          {/* Kolom Foto Desa Berbingkai Tegas + Takarir Editorial */}
          <div className="min-w-0 lg:col-span-5">
            <figure className="card-elevated rounded-md p-2">
              <FotoDesa
                src={fotoUrl}
                alt="Bentang sawah terasering dan aliran sungai perdesaan di Kabupaten Tasikmalaya"
                width={880}
                height={660}
                aspectClass="aspect-[4/3]"
                prioritasUtama={true}
                labelPlaceholder="Foto suasana Desa Tanjungsari"
              />
              <figcaption className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1 text-xs text-content-muted">
                <span>Lanskap pertanian wilayah Tasikmalaya</span>
                <span className="font-semibold text-primary-text">
                  Priangan Timur
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
