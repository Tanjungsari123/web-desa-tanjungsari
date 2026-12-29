import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faClock,
  faComments,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa } from '../lib/types';
import { buatTautanWhatsApp, uraiTautanPetaKantor } from '../lib/infoDesa';
import StatusMuatData from './StatusMuatData';

const RingkasanPetaDesa = lazy(() => import('./RingkasanPetaDesa'));

interface KontakLokasiSectionProps {
  infoDesa: InfoDesa | null;
  sedangMemuat: boolean;
  pesanGalat: string | null;
  onMuatUlang: () => void;
}

export default function KontakLokasiSection({
  infoDesa,
  sedangMemuat,
  pesanGalat,
  onMuatUlang,
}: KontakLokasiSectionProps) {
  const tautanWa = infoDesa
    ? buatTautanWhatsApp(infoDesa.nomor_whatsapp)
    : null;
  const { urlBukaMaps } = uraiTautanPetaKantor(infoDesa?.peta_embed_url);

  return (
    <section
      id="kontak-lokasi"
      aria-labelledby="judul-kontak-lokasi"
      className="bg-pattern-anyaman border-t border-border-subtle bg-surface-subtle"
    >
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mb-6 max-w-[65ch] sm:mb-8">
          <p className="kicker-editorial">Wilayah &amp; Pelayanan Balai Desa</p>
          <h2
            id="judul-kontak-lokasi"
            className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
          >
            Peta wilayah dan kontak kantor desa
          </h2>
          <p className="mt-2 text-base leading-relaxed text-content-muted">
            Tinjau batas administratif wilayah Desa Tanjungsari atau hubungi
            pelayanan kantor desa pada jam kerja.
          </p>
        </div>

        {sedangMemuat ? (
          <div className="card-surface rounded-md p-8 text-center text-base text-content-muted">
            Memuat informasi kontak kantor desa...
          </div>
        ) : pesanGalat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={pesanGalat}
            onMuatUlang={onMuatUlang}
          />
        ) : !infoDesa ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Informasi alamat dan kontak kantor desa belum tersedia."
            onMuatUlang={onMuatUlang}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-7">
            {/* Detail Alamat, Jam, dan Tombol WhatsApp */}
            <div className="card-surface flex min-w-0 flex-col justify-between rounded-md p-5 sm:p-7 lg:col-span-5">
              <div className="divide-y divide-border-subtle">
                <div className="pb-4 sm:pb-5">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-primary-text uppercase">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Alamat Kantor Desa</span>
                  </h3>
                  <p className="mt-2 break-words text-[15px] leading-relaxed text-content sm:text-base">
                    {infoDesa.alamat_kantor}
                  </p>
                </div>

                <div className="pt-4 sm:pt-5">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-primary-text uppercase">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Jam Pelayanan</span>
                  </h3>
                  <p className="mt-2 break-words text-[15px] leading-relaxed text-content sm:text-base">
                    {infoDesa.jam_pelayanan}
                  </p>
                </div>
              </div>

              {/* Tombol Utama WhatsApp */}
              <div className="mt-6 border-t border-border-subtle pt-5">
                {tautanWa ? (
                  <a
                    href={tautanWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Hubungi lewat WhatsApp</span>
                  </a>
                ) : (
                  <Link
                    to="/kontak"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Hubungi lewat WhatsApp</span>
                  </Link>
                )}

                {urlBukaMaps && (
                  <a
                    href={urlBukaMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
                  >
                    <span>Buka Kantor Desa di Google Maps</span>
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="h-3.5 w-3.5 text-primary-text"
                      aria-hidden="true"
                    />
                  </a>
                )}

                <p className="mt-3 break-words text-xs text-content-muted">
                  Nomor WhatsApp:{' '}
                  <span className="font-semibold text-content">
                    {infoDesa.nomor_whatsapp}
                  </span>
                </p>
              </div>
            </div>

            {/* Peta Interaktif Batas Wilayah Desa */}
            <div className="min-w-0 lg:col-span-7">
              <Suspense
                fallback={
                  <div className="card-surface flex min-h-[340px] items-center justify-center rounded-md p-6 text-sm text-content-muted">
                    Menyiapkan ringkasan peta wilayah...
                  </div>
                }
              >
                <RingkasanPetaDesa tundaHinggaTerlihat={true} />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
