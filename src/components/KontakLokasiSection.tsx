import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faComments,
  faLocationDot,
  faMapLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa } from '../lib/types';
import { buatTautanWhatsApp } from '../lib/infoDesa';
import DummyBadge from './DummyBadge';
import StatusMuatData from './StatusMuatData';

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
      className="border-t border-border-subtle bg-surface-subtle"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mb-8 max-w-[65ch]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="judul-kontak-lokasi"
              className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
            >
              Kontak dan lokasi
            </h2>
            <DummyBadge />
          </div>
          <p className="mt-2 text-base leading-relaxed text-content-muted">
            Datang langsung pada jam kerja atau hubungi pelayanan kantor desa
            melalui WhatsApp.
          </p>
        </div>

        {sedangMemuat ? (
          <div className="card-surface rounded-2xl p-8 text-center text-base text-content-muted">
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
            <div className="card-surface flex min-w-0 flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-6">
              <div className="space-y-6">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-sans text-base font-bold text-content">
                      Alamat Kantor Desa
                    </h3>
                    <p className="mt-1 break-words text-base leading-relaxed text-content-muted">
                      {infoDesa.alamat_kantor}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-sans text-base font-bold text-content">
                      Jam Pelayanan
                    </h3>
                    <p className="mt-1 break-words text-base leading-relaxed text-content-muted">
                      {infoDesa.jam_pelayanan}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tombol Utama WhatsApp */}
              <div className="mt-8 border-t border-border-subtle pt-6">
                {tautanWa ? (
                  <a
                    href={tautanWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-5 w-5"
                      aria-hidden="true"
                    />
                    <span>Hubungi lewat WhatsApp</span>
                  </a>
                ) : (
                  <Link
                    to="/kontak"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-5 w-5"
                      aria-hidden="true"
                    />
                    <span>Hubungi lewat WhatsApp</span>
                  </Link>
                )}

                <p className="mt-3 break-words text-sm text-content-muted">
                  Nomor WhatsApp:{' '}
                  <span className="font-semibold text-content">
                    {infoDesa.nomor_whatsapp}
                  </span>
                </p>
              </div>
            </div>

            {/* Peta atau Placeholder Lokasi */}
            <div className="min-w-0 lg:col-span-6">
              {infoDesa.peta_embed_url ? (
                <div className="card-surface h-full min-h-[280px] overflow-hidden rounded-2xl">
                  <iframe
                    src={infoDesa.peta_embed_url}
                    title="Peta Lokasi Kantor Desa Tanjungsari"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[280px] w-full border-0"
                  />
                </div>
              ) : (
                <div
                  role="img"
                  aria-label="Placeholder peta lokasi Kantor Desa Tanjungsari"
                  className="card-surface flex h-full min-h-[280px] w-full flex-col items-center justify-center rounded-2xl border-dashed border-border-strong p-6 text-center sm:min-h-[320px]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
                    <FontAwesomeIcon
                      icon={faMapLocationDot}
                      className="h-6 w-6"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-1.5 text-base font-bold text-primary-text">
                    [PETA: Lokasi Kantor Desa Tanjungsari]
                  </p>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-content-muted">
                    Peta lokasi kantor desa akan disematkan setelah titik
                    koordinat resmi dikonfirmasi oleh perangkat desa.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
