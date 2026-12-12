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
import { usePageMeta } from '../lib/seo';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function LayananSurat() {
  usePageMeta(
    'Layanan Surat — Desa Tanjungsari',
    'Daftar syarat pengurusan surat warga (KTP/KK, SKTM, SKU, Domisili, Pengantar Nikah) serta jam pelayanan loket Kantor Desa Tanjungsari.',
  );

  const [daftarSurat, setDaftarSurat] = useState<LayananSuratItem[]>([]);
  const [memuatSurat, setMemuatSurat] = useState(true);
  const [galatSurat, setGalatSurat] = useState<string | null>(null);
  const [idTerbuka, setIdTerbuka] = useState<number | null>(null);

  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);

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
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full border border-border-subtle bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary-text">
              Pelayanan Warga
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content sm:text-4xl lg:text-[2.75rem]">
            Layanan Surat Desa
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
            Pilih jenis surat di bawah ini untuk melihat berkas persyaratan yang
            perlu disiapkan sebelum datang ke loket pelayanan kantor desa.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Kartu Informasi Jam Pelayanan & Lokasi */}
        <section
          aria-label="Jam dan lokasi pelayanan surat"
          className="card-surface rounded-2xl p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-8">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                  <FontAwesomeIcon
                    icon={faClock}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-sans text-base font-bold text-content">
                    Jam Pelayanan Loket Surat
                  </h2>
                  <p className="mt-1 break-words text-base text-content-muted">
                    {jamPelayanan}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                  <FontAwesomeIcon
                    icon={faLocationDot}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-sans text-base font-bold text-content">
                    Tempat Pengurusan
                  </h2>
                  <p className="mt-1 break-words text-base text-content-muted">
                    {alamatKantor}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
              <p className="text-sm leading-relaxed text-content-muted">
                Masih ragu mengenai kelengkapan berkas tertentu?
              </p>
              <Link
                to="/kontak"
                className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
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
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <h2
              id="judul-daftar-jenis-surat"
              className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
            >
              Persyaratan per Jenis Surat
            </h2>
            <DummyBadge />
          </div>

          {memuatSurat ? (
            <div
              role="status"
              className="card-surface rounded-2xl p-8 text-center text-base text-content-muted"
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
            <div className="space-y-4">
              {daftarSurat.map((surat) => {
                const terbuka = idTerbuka === surat.id;
                const idPanel = `panel-surat-${surat.id}`;
                const idTombol = `tombol-surat-${surat.id}`;

                return (
                  <div
                    key={surat.id}
                    className={`overflow-hidden rounded-2xl border bg-surface transition-all ${
                      terbuka
                        ? 'border-border-strong shadow-sm'
                        : 'border-border-subtle'
                    }`}
                  >
                    <h3>
                      <button
                        id={idTombol}
                        type="button"
                        onClick={() => toggleAkordeon(surat.id)}
                        aria-expanded={terbuka}
                        aria-controls={idPanel}
                        className="flex min-h-[72px] w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-subtle active:bg-surface-muted sm:px-6"
                      >
                        <span className="flex min-w-0 items-start gap-4 sm:items-center">
                          <span
                            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors sm:mt-0 ${
                              terbuka
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-primary-soft text-primary-text'
                            }`}
                          >
                            <FontAwesomeIcon
                              icon={faFileLines}
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-sans text-lg font-bold text-content">
                              {surat.nama_surat}
                            </span>
                            <span className="mt-0.5 block font-sans text-base font-normal text-content-muted">
                              {surat.deskripsi}
                            </span>
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-subtle px-3 py-1.5 text-sm font-semibold text-primary-text">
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
                        className="border-t border-border-subtle bg-surface-subtle px-5 py-6 sm:px-6 sm:py-7"
                      >
                        <p className="text-base font-bold text-content">
                          Dokumen persyaratan yang perlu dibawa:
                        </p>

                        <ul className="mt-4 max-w-[65ch] space-y-3">
                          {surat.persyaratan.map((syarat, indeks) => (
                            <li
                              key={indeks}
                              className="flex items-start gap-3 text-base leading-relaxed text-content"
                            >
                              <FontAwesomeIcon
                                icon={faCircleCheck}
                                className="mt-1 h-4 w-4 shrink-0 text-primary-text"
                                aria-hidden="true"
                              />
                              <span className="min-w-0">{syarat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 space-y-2.5 rounded-xl border border-border-subtle bg-surface p-4 text-sm text-content-muted">
                          {surat.catatan && (
                            <p className="flex items-start gap-2.5">
                              <FontAwesomeIcon
                                icon={faCircleInfo}
                                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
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
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary-text"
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
