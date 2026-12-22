import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faExpand,
  faImage,
  faSitemap,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa, PerangkatDesaItem } from '../lib/types';
import { getInfoDesa } from '../lib/infoDesa';
import { getPerangkatDesa } from '../lib/profil';
import { usePageMeta } from '../lib/seo';
import BaganPerangkatDesa from '../components/BaganPerangkatDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import ModalDetail from '../components/ModalDetail';
import StatusMuatData from '../components/StatusMuatData';

export default function PerangkatDesa() {
  usePageMeta(
    'Struktur Perangkat Desa | Desa Tanjungsari',
    'Bagan pohon struktur organisasi perangkat Pemerintah Desa Tanjungsari beserta dokumen foto struktur cetak resmi, masa jabatan, dan rincian tupoksi.',
  );

  const [perangkat, setPerangkat] = useState<PerangkatDesaItem[]>([]);
  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [tabAktif, setTabAktif] = useState<'interaktif' | 'cetak'>(
    'interaktif',
  );
  const [modalPerbesarTerbuka, setModalPerbesarTerbuka] = useState(false);

  const muatPerangkat = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const [dataPerangkat, dataInfo] = await Promise.all([
        getPerangkatDesa(),
        getInfoDesa().catch(() => null),
      ]);
      setPerangkat(dataPerangkat);
      setInfoDesa(dataInfo);
    } catch {
      setGalat(
        'Daftar perangkat desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatPerangkat();
  }, [muatPerangkat]);

  const fotoStrukturCetak = infoDesa?.foto_bagan_struktur_url ?? null;

  return (
    <div>
      <KepalaHalaman
        kicker="Pemerintahan Desa"
        judul="Struktur Organisasi Perangkat Desa"
        deskripsi="Bagan susunan perangkat Pemerintah Desa Tanjungsari. Pilih kotak jabatan pada bagan interaktif untuk membaca tupoksi, atau buka tab Foto Struktur Cetak untuk melihat dokumen bagan resmi."
        identitas="perangkat"
      />

      <section
        id="perangkat-desa"
        aria-label="Bagan organisasi perangkat desa"
        className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:space-y-8 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
      >
        {/* Sakelar Tab: Bagan Interaktif vs Foto Struktur Cetak */}
        <div
          role="tablist"
          aria-label="Pilih tampilan struktur perangkat desa"
          className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tabAktif === 'interaktif'}
            onClick={() => setTabAktif('interaktif')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded border px-4 py-2 text-sm font-semibold transition-colors ${
              tabAktif === 'interaktif'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
            }`}
          >
            <FontAwesomeIcon
              icon={faSitemap}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Bagan Pohon Interaktif</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tabAktif === 'cetak'}
            onClick={() => setTabAktif('cetak')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded border px-4 py-2 text-sm font-semibold transition-colors ${
              tabAktif === 'cetak'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
            }`}
          >
            <FontAwesomeIcon
              icon={faImage}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Foto Struktur Cetak</span>
          </button>
        </div>

        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-7 text-center text-base text-content-muted"
          >
            Memuat struktur perangkat desa...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatPerangkat}
          />
        ) : tabAktif === 'interaktif' ? (
          perangkat.length === 0 ? (
            <StatusMuatData
              jenis="kosong"
              pesan="Daftar perangkat desa belum tersedia."
              onMuatUlang={muatPerangkat}
            />
          ) : (
            <BaganPerangkatDesa daftarPerangkat={perangkat} />
          )
        ) : (
          <div className="card-surface overflow-hidden rounded-md p-5 sm:p-7">
            <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="kicker-editorial">Dokumen Resmi Balai Desa</p>
                <h2 className="mt-1 text-xl font-bold text-content sm:text-2xl">
                  Foto Struktur Organisasi Versi Cetak
                </h2>
                <p className="mt-1 text-sm text-content-muted">
                  Lampiran gambar papan atau bagan struktur cetak resmi
                  Pemerintah Desa Tanjungsari.
                </p>
              </div>

              {fotoStrukturCetak && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalPerbesarTerbuka(true)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle sm:text-sm"
                  >
                    <FontAwesomeIcon
                      icon={faExpand}
                      className="h-3.5 w-3.5 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>Perbesar</span>
                  </button>

                  <a
                    href={fotoStrukturCetak}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
                  >
                    <span>Buka Gambar Penuh</span>
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="h-3 w-3"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              )}
            </div>

            {fotoStrukturCetak ? (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setModalPerbesarTerbuka(true)}
                  aria-label="Perbesar foto struktur organisasi perangkat desa"
                  className="group block w-full overflow-hidden rounded border border-border-subtle bg-surface-subtle p-2 transition-colors hover:border-border-strong sm:p-3"
                >
                  <img
                    src={fotoStrukturCetak}
                    alt="Bagan struktur organisasi perangkat Pemerintah Desa Tanjungsari versi cetak"
                    loading="lazy"
                    className="mx-auto max-h-[720px] w-auto rounded object-contain"
                  />
                </button>
                <p className="mt-2.5 text-center text-xs text-content-muted">
                  Ketuk gambar atau tombol Perbesar untuk melihat tulisan pada
                  bagan secara lebih jelas.
                </p>
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center justify-center rounded border border-dashed border-border-strong bg-surface-subtle px-6 py-14 text-center">
                <FontAwesomeIcon
                  icon={faImage}
                  className="h-7 w-7 text-primary-text"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-bold text-content">
                  Foto Struktur Cetak Belum Diunggah
                </p>
                <p className="mt-1 max-w-md text-sm leading-relaxed text-content-muted">
                  Dokumen gambar struktur perangkat desa versi cetak akan tampil
                  di sini setelah diunggah oleh perangkat desa melalui menu
                  Perangkat &amp; Lembaga pada Panel Pengelola.
                </p>
                <button
                  type="button"
                  onClick={() => setTabAktif('interaktif')}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-content hover:bg-surface-muted sm:text-sm"
                >
                  <FontAwesomeIcon
                    icon={faSitemap}
                    className="h-3.5 w-3.5 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>Lihat Bagan Pohon Interaktif</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Modal Pratinjau Diperbesar */}
      <ModalDetail
        terbuka={modalPerbesarTerbuka && Boolean(fotoStrukturCetak)}
        onTutup={() => setModalPerbesarTerbuka(false)}
        kicker="Dokumen Struktur Pemerintahan"
        judul="Bagan Struktur Cetak Desa Tanjungsari"
      >
        {fotoStrukturCetak && (
          <div className="space-y-4">
            <div className="overflow-auto rounded border border-border-subtle bg-surface-subtle p-2">
              <img
                src={fotoStrukturCetak}
                alt="Bagan struktur organisasi perangkat Desa Tanjungsari ukuran penuh"
                className="mx-auto h-auto max-w-full object-contain"
              />
            </div>
            <div className="flex justify-end">
              <a
                href={fotoStrukturCetak}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <span>Buka di Tab Baru / Unduh</span>
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        )}
      </ModalDetail>
    </div>
  );
}
