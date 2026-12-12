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
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function Kontak() {
  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [infoPlaceholderWa, setInfoPlaceholderWa] = useState(false);

  useEffect(() => {
    document.title = 'Kontak — Desa Tanjungsari';
  }, []);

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
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full bg-primary-light px-3.5 py-1 text-sm font-semibold text-primary">
              Hubungi Kami
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
            Kontak &amp; Lokasi Kantor Desa
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-content-muted sm:text-lg">
            Informasi alamat balai desa, jam pelayanan warga, serta kontak
            WhatsApp resmi Pemerintah Desa Tanjungsari.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {sedangMemuat ? (
          <div
            role="status"
            className="rounded-2xl border border-border-subtle bg-white p-8 text-center text-base text-content-muted"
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
                className="rounded-2xl border border-primary/30 bg-white p-6 shadow-sm sm:p-7"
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

                <p className="mt-2 text-base leading-relaxed text-content-muted">
                  Gunakan WhatsApp untuk menanyakan persyaratan surat atau
                  informasi pelayanan sebelum datang ke balai desa.
                </p>

                <div className="mt-5">
                  {tautanWa ? (
                    <a
                      href={tautanWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark sm:w-auto"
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
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-primary-dark sm:w-auto"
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
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent/35 bg-accent/10 p-3.5 text-sm text-content"
                  >
                    <FontAwesomeIcon
                      icon={faCircleInfo}
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark"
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
                className="space-y-5 rounded-2xl border border-border-subtle bg-white p-6 shadow-xs sm:p-7"
              >
                <h2
                  id="judul-alamat-jam"
                  className="text-xl font-bold text-content"
                >
                  Informasi Kunjungan Balai Desa
                </h2>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-content">
                      Alamat Kantor Desa
                    </h3>
                    <p className="mt-1 break-words text-base text-content-muted">
                      {infoDesa.alamat_kantor}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-content">
                      Jam Pelayanan
                    </h3>
                    <p className="mt-1 break-words text-base text-content-muted">
                      {infoDesa.jam_pelayanan}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border-subtle pt-4">
                  <Link
                    to="/layanan-surat"
                    className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-primary transition-colors hover:text-primary-dark"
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
                <div className="h-full min-h-[340px] overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs">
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
                  className="flex h-full min-h-[320px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/35 bg-gradient-to-br from-primary-light/70 via-surface-cream to-white p-8 text-center shadow-2xs sm:min-h-[380px]"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                    <FontAwesomeIcon
                      icon={faMapLocationDot}
                      className="h-7 w-7"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 rounded-lg bg-white px-4 py-2 text-base font-bold text-primary shadow-2xs">
                    [PETA: Lokasi Kantor Desa Tanjungsari]
                  </p>
                  <p className="mt-3 max-w-sm text-base text-content-muted">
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
