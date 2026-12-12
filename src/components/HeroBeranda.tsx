import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileLines, faPhone } from '@fortawesome/free-solid-svg-icons';
import FotoDesa from './FotoDesa';

interface HeroBerandaProps {
  deskripsi: string;
  fotoUrl?: string | null;
}

export default function HeroBeranda({ deskripsi, fotoUrl }: HeroBerandaProps) {
  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-surface">
      {/* Aksen gradien halus di latar tepi atas, bukan di belakang teks utama */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-primary-soft/55 to-transparent"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Teks & Aksi */}
          <div className="min-w-0 lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-border-subtle bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary-text">
              Portal Resmi Pemerintah Desa
            </span>

            <h1 className="mt-5 text-[clamp(2.15rem,4.5vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-content">
              Selamat datang di Desa Tanjungsari
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-[1.7] text-content-muted sm:text-lg">
              {deskripsi}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                to="/layanan-surat"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:bg-primary-active"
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
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-border-strong bg-surface px-5 py-3 text-base font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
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

          {/* Kolom Foto Desa */}
          <div className="min-w-0 lg:col-span-5">
            <div className="card-elevated rounded-3xl p-2 sm:p-2.5">
              <FotoDesa
                src={fotoUrl}
                alt="Ilustrasi suasana bentang alam dan lingkungan Desa Tanjungsari"
                width={640}
                height={480}
                aspectClass="aspect-[4/3]"
                prioritasUtama={true}
                labelPlaceholder="[FOTO: suasana desa]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
