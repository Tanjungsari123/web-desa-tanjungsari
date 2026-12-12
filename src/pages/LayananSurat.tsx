import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faCircleCheck,
  faCircleInfo,
  faClock,
  faComments,
  faFileLines,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa, LayananSuratItem } from '../lib/types';
import { getLayananSurat } from '../lib/layananSurat';
import { getInfoDesa } from '../lib/infoDesa';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function LayananSurat() {
  const [daftarSurat, setDaftarSurat] = useState<LayananSuratItem[]>([]);
  const [memuatSurat, setMemuatSurat] = useState(true);
  const [galatSurat, setGalatSurat] = useState<string | null>(null);
  const [idTerbuka, setIdTerbuka] = useState<number | null>(null);

  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);

  useEffect(() => {
    document.title = 'Layanan Surat — Desa Tanjungsari';
  }, []);

  const muatData = useCallback(async () => {
    setMemuatSurat(true);
    setGalatSurat(null);
    try {
      const [suratData, infoData] = await Promise.all([
        getLayananSurat(),
        getInfoDesa().catch(() => null),
      ]);
      setDaftarSurat(suratData);
      setInfoDesa(infoData);
      if (suratData.length > 0) {
        setIdTerbuka((sebelumnya) => sebelumnya ?? suratData[0].id);
      }
    } catch {
      setGalatSurat(
        'Daftar persyaratan layanan surat gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatSurat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  const toggleAkordeon = (id: number) => {
    setIdTerbuka((sebelumnya) => (sebelumnya === id ? null : id));
  };

  const jamPelayanan =
    infoDesa?.jam_pelayanan ??
    'Senin – Jumat, [08.00 – 15.00 WIB] (Sabtu, Minggu & Hari Libur Nasional tutup)';
  const alamatKantor =
    infoDesa?.alamat_kantor ?? '[Alamat Lengkap Kantor Desa Tanjungsari]';

  return (
    <div>
      {/* Kepala Halaman */}
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full bg-primary-light px-3.5 py-1 text-sm font-semibold text-primary">
              Pelayanan Warga
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
            Layanan Surat Desa
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-content-muted sm:text-lg">
            Pilih jenis surat di bawah ini untuk melihat berkas persyaratan yang
            perlu disiapkan sebelum datang ke loket pelayanan kantor desa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Kartu Informasi Jam Pelayanan & Lokasi */}
        <section
          aria-label="Jam dan lokasi pelayanan surat"
          className="rounded-2xl border border-primary/25 bg-white p-6 shadow-xs sm:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <FontAwesomeIcon
                    icon={faClock}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-content">
                    Jam Pelayanan Loket Surat
                  </h2>
                  <p className="mt-0.5 break-words text-base text-content-muted">
                    {jamPelayanan}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <FontAwesomeIcon
                    icon={faLocationDot}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-content">
                    Tempat Pengurusan
                  </h2>
                  <p className="mt-0.5 break-words text-base text-content-muted">
                    {alamatKantor}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <p className="text-sm text-content-muted">
                Masih ragu mengenai kelengkapan berkas tertentu?
              </p>
              <Link
                to="/kontak"
                className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                <FontAwesomeIcon
                  icon={faComments}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Tanya kantor desa</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Akordeon Daftar Jenis Surat */}
        <section aria-labelledby="judul-daftar-jenis-surat">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <h2
              id="judul-daftar-jenis-surat"
              className="text-2xl font-bold tracking-tight text-content"
            >
              Persyaratan per Jenis Surat
            </h2>
            <DummyBadge />
          </div>

          {memuatSurat ? (
            <div
              role="status"
              className="rounded-2xl border border-border-subtle bg-white p-8 text-center text-base text-content-muted"
            >
              Memuat daftar persyaratan surat...
            </div>
          ) : galatSurat ? (
            <StatusMuatData
              jenis="gagal"
              pesan={galatSurat}
              onMuatUlang={muatData}
            />
          ) : daftarSurat.length === 0 ? (
            <StatusMuatData
              jenis="kosong"
              pesan="Daftar persyaratan layanan surat belum tersedia."
              onMuatUlang={muatData}
            />
          ) : (
            <div className="space-y-3.5">
              {daftarSurat.map((surat) => {
                const terbuka = idTerbuka === surat.id;
                const idPanel = `panel-surat-${surat.id}`;
                const idTombol = `tombol-surat-${surat.id}`;

                return (
                  <div
                    key={surat.id}
                    className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
                      terbuka
                        ? 'border-primary/45 shadow-sm'
                        : 'border-border-subtle shadow-2xs'
                    }`}
                  >
                    <h3>
                      <button
                        id={idTombol}
                        type="button"
                        onClick={() => toggleAkordeon(surat.id)}
                        aria-expanded={terbuka}
                        aria-controls={idPanel}
                        className="flex min-h-[68px] w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-cream/60 sm:px-6"
                      >
                        <span className="flex min-w-0 items-start gap-3.5 sm:items-center">
                          <span
                            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors sm:mt-0 ${
                              terbuka
                                ? 'bg-primary text-white'
                                : 'bg-primary-light text-primary'
                            }`}
                          >
                            <FontAwesomeIcon
                              icon={faFileLines}
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-lg font-bold text-content">
                              {surat.nama_surat}
                            </span>
                            <span className="mt-0.5 block text-base font-normal text-content-muted">
                              {surat.deskripsi}
                            </span>
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-cream px-2.5 py-1.5 text-sm font-semibold text-primary">
                          <span className="hidden sm:inline">
                            {terbuka ? 'Tutup' : 'Syarat'}
                          </span>
                          <FontAwesomeIcon
                            icon={faChevronDown}
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              terbuka ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </h3>

                    {terbuka && (
                      <div
                        id={idPanel}
                        role="region"
                        aria-labelledby={idTombol}
                        className="border-t border-border-subtle bg-surface-card px-5 py-5 sm:px-6 sm:py-6"
                      >
                        <p className="text-base font-bold text-content">
                          Dokumen persyaratan yang perlu dibawa:
                        </p>

                        <ul className="mt-3.5 space-y-2.5">
                          {surat.persyaratan.map((syarat, indeks) => (
                            <li
                              key={indeks}
                              className="flex items-start gap-3 text-base text-content"
                            >
                              <FontAwesomeIcon
                                icon={faCircleCheck}
                                className="mt-1 h-4 w-4 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                              <span className="min-w-0">{syarat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-5 space-y-2 rounded-xl border border-border-subtle bg-white p-4 text-sm text-content-muted">
                          {surat.catatan && (
                            <p className="flex items-start gap-2.5">
                              <FontAwesomeIcon
                                icon={faCircleInfo}
                                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                                aria-hidden="true"
                              />
                              <span>
                                <strong className="text-content">
                                  Catatan:
                                </strong>{' '}
                                {surat.catatan}
                              </span>
                            </p>
                          )}
                          <p className="flex items-start gap-2.5">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="text-content">
                                Jam pelayanan:
                              </strong>{' '}
                              {jamPelayanan}
                            </span>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
