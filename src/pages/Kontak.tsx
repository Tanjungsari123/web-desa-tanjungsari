import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faClock,
  faComments,
  faFileLines,
  faLocationDot,
  faMapLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa } from '../lib/types';
import { buatTautanWhatsApp, getInfoDesa } from '../lib/infoDesa';
import { usePageMeta } from '../lib/seo';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function Kontak() {
  usePageMeta(
    'Kontak & Lokasi — Desa Tanjungsari',
    'Alamat Balai Desa Tanjungsari, jam pelayanan warga, kontak WhatsApp resmi, dan peta lokasi kantor desa di Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [infoPlaceholderWa, setInfoPlaceholderWa] = useState(false);

  const muatInfo = useCallback(async () => {
    setSedangMemuat(true);
    setPesanGalat(null);
    try {
      const data = await getInfoDesa();
      setInfoDesa(data);
    } catch {
      setPesanGalat(
        'Informasi kontak dan lokasi kantor desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setSedangMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatInfo();
  }, [muatInfo]);

  const tautanWa = infoDesa
    ? buatTautanWhatsApp(infoDesa.nomor_whatsapp)
    : null;

  return (
    <div>
      {/* Kepala Halaman */}
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full border border-border-subtle bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary-text">
              Hubungi Kami
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content sm:text-4xl lg:text-[2.75rem]">
            Kontak &amp; Lokasi Kantor Desa
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
            Informasi alamat balai desa, jam pelayanan warga, serta kontak
            WhatsApp resmi Pemerintah Desa Tanjungsari.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {sedangMemuat ? (
          <div
            role="status"
            className="card-surface rounded-2xl p-8 text-center text-base text-content-muted"
          >
            Memuat informasi kontak kantor desa...
          </div>
        ) : pesanGalat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={pesanGalat}
            onMuatUlang={muatInfo}
          />
        ) : !infoDesa ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Informasi kontak kantor desa belum tersedia."
            onMuatUlang={muatInfo}
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Kolom Kiri: Tombol WhatsApp, Alamat, dan Jam Pelayanan */}
            <div className="space-y-6 lg:col-span-6">
              {/* Kartu Aksi Utama WhatsApp */}
              <section
                aria-labelledby="judul-wa-desa"
                className="card-elevated rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id="judul-wa-desa"
                    className="text-xl font-bold text-content sm:text-2xl"
                  >
                    Layanan Pesan WhatsApp
                  </h2>
                  <DummyBadge />
                </div>

                <p className="mt-3 text-base leading-relaxed text-content-muted">
                  Gunakan WhatsApp untuk menanyakan persyaratan surat atau
                  informasi pelayanan sebelum datang ke balai desa.
                </p>

                <div className="mt-6">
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
                    <button
                      type="button"
                      onClick={() => setInfoPlaceholderWa(true)}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto"
                    >
                      <FontAwesomeIcon
                        icon={faComments}
                        className="h-5 w-5"
                        aria-hidden="true"
                      />
                      <span>Hubungi lewat WhatsApp</span>
                    </button>
                  )}

                  <p className="mt-3 break-words text-sm text-content-muted">
                    Nomor resmi:{' '}
                    <span className="font-semibold text-content">
                      {infoDesa.nomor_whatsapp}
                    </span>
                  </p>
                </div>

                {infoPlaceholderWa && !tautanWa && (
                  <div
                    role="status"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-status-info-border bg-status-info-bg p-4 text-sm text-status-info-text"
                  >
                    <FontAwesomeIcon
                      icon={faCircleInfo}
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Nomor WhatsApp resmi kantor desa masih berupa placeholder{' '}
                      <strong>{infoDesa.nomor_whatsapp}</strong> dan akan segera
                      diaktifkan setelah dikonfirmasi oleh perangkat desa.
                    </span>
                  </div>
                )}
              </section>

              {/* Kartu Alamat & Jam Pelayanan */}
              <section
                aria-labelledby="judul-alamat-jam"
                className="card-surface space-y-5 rounded-2xl p-6 sm:p-8"
              >
                <h2
                  id="judul-alamat-jam"
                  className="text-xl font-bold text-content"
                >
                  Informasi Kunjungan Balai Desa
                </h2>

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

                <div className="border-t border-border-subtle pt-4">
                  <Link
                    to="/layanan-surat"
                    className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-primary-text underline-offset-4 hover:underline"
                  >
                    <FontAwesomeIcon
                      icon={faFileLines}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Lihat daftar syarat layanan surat</span>
                  </Link>
                </div>
              </section>
            </div>

            {/* Kolom Kanan: Peta Lokasi (Embed atau Placeholder) */}
            <section
              aria-labelledby="judul-peta-desa"
              className="flex flex-col lg:col-span-6"
            >
              <h2 id="judul-peta-desa" className="sr-only">
                Peta Lokasi Kantor Desa Tanjungsari
              </h2>

              {infoDesa.peta_embed_url ? (
                <div className="card-surface h-full min-h-[340px] overflow-hidden rounded-2xl">
                  <iframe
                    src={infoDesa.peta_embed_url}
                    title="Peta Lokasi Kantor Desa Tanjungsari"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[340px] w-full border-0"
                  />
                </div>
              ) : (
                <div
                  role="img"
                  aria-label="Placeholder peta lokasi Kantor Desa Tanjungsari"
                  className="card-surface flex h-full min-h-[320px] w-full flex-col items-center justify-center rounded-2xl border-dashed border-border-strong p-8 text-center sm:min-h-[400px]"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
                    <FontAwesomeIcon
                      icon={faMapLocationDot}
                      className="h-7 w-7"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 rounded-lg border border-border-subtle bg-surface-subtle px-4 py-2 text-base font-bold text-primary-text">
                    [PETA: Lokasi Kantor Desa Tanjungsari]
                  </p>
                  <p className="mt-3 max-w-sm text-base leading-relaxed text-content-muted">
                    Peta interaktif lokasi balai desa akan otomatis tampil di
                    sini setelah tautan koordinat resmi dimasukkan ke data desa.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
