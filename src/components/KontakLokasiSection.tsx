import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faClock,
  faComments,
  faLocationDot,
  faMapLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa } from '../lib/types';
import { buatTautanWhatsApp } from '../lib/infoDesa';
import StatusMuatData from './StatusMuatData';
import { VektorLanskapSawah } from './VektorPedesaan';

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

  return (
    <section
      id="kontak-lokasi"
      aria-labelledby="judul-kontak-lokasi"
      className="bg-pattern-anyaman border-t border-border-subtle bg-surface-subtle"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
        <div className="mb-8 max-w-[65ch]">
          <p className="kicker-editorial">Pelayanan Balai Desa</p>
          <h2
            id="judul-kontak-lokasi"
            className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
          >
            Kontak dan lokasi
          </h2>
          <p className="mt-2 text-base leading-relaxed text-content-muted">
            Datang langsung pada jam kerja atau hubungi pelayanan kantor desa
            melalui WhatsApp.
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
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Detail Alamat, Jam, dan Tombol WhatsApp */}
            <div className="card-surface flex min-w-0 flex-col justify-between rounded-md p-6 sm:p-8 lg:col-span-6">
              <div className="divide-y divide-border-subtle">
                <div className="pb-5">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-primary-text uppercase">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Alamat Kantor Desa</span>
                  </h3>
                  <p className="mt-2 break-words text-base leading-relaxed text-content">
                    {infoDesa.alamat_kantor}
                  </p>
                </div>

                <div className="pt-5">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-primary-text uppercase">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Jam Pelayanan</span>
                  </h3>
                  <p className="mt-2 break-words text-base leading-relaxed text-content">
                    {infoDesa.jam_pelayanan}
                  </p>
                </div>
              </div>

              {/* Tombol Utama WhatsApp */}
              <div className="mt-7 border-t border-border-subtle pt-6">
                {tautanWa ? (
                  <a
                    href={tautanWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded bg-primary px-6 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto"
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
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded bg-primary px-6 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Hubungi lewat WhatsApp</span>
                  </Link>
                )}

                <p className="mt-3 break-words text-xs text-content-muted">
                  Nomor WhatsApp:{' '}
                  <span className="font-semibold text-content">
                    {infoDesa.nomor_whatsapp}
                  </span>
                </p>
              </div>
            </div>

            {/* Peta Wilayah / Lokasi */}
            <div className="min-w-0 lg:col-span-6">
              {infoDesa.peta_embed_url ? (
                <div className="card-surface h-full min-h-[280px] overflow-hidden rounded-md">
                  <iframe
                    src={infoDesa.peta_embed_url}
                    title="Peta Lokasi Kantor Desa Tanjungsari"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[280px] w-full border-0"
                  />
                </div>
              ) : (
                <div className="card-surface relative flex h-full min-h-[280px] w-full flex-col items-center justify-between overflow-hidden rounded-md p-6 text-center sm:min-h-[320px] sm:p-8">
                  <div className="my-auto flex flex-col items-center">
                    <FontAwesomeIcon
                      icon={faMapLocationDot}
                      className="h-6 w-6 text-primary-text"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-base font-bold text-content">
                      Peta Wilayah &amp; Balai Desa Tanjungsari
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-content-muted">
                      Peta batas wilayah desa dan titik fasilitas umum sedang
                      disiapkan. Koordinat balai desa akan diverifikasi bersama
                      perangkat desa.
                    </p>
                    <Link
                      to="/peta-desa"
                      className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-1.5 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
                    >
                      <span>Buka halaman Peta Wilayah</span>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="h-3.5 w-3.5 text-primary-text"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>

                  <VektorLanskapSawah className="-mx-8 -mb-8 w-[115%] max-w-none text-primary-text opacity-55" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
