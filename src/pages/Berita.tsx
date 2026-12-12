import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBullhorn,
  faCalendarDays,
  faSliders,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import type { BeritaItem } from '../lib/types';
import { SHOW_DUMMY_LABEL } from '../lib/config';
import { formatTanggalIndonesia, getBeritaTerbit } from '../lib/berita';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

type ModeTampilan = 'normal' | 'memuat' | 'kosong' | 'gagal';

function buatRingkasan(isi: string, maksKarakter = 180): string {
  const satuBaris = isi.replace(/\s+/g, ' ').trim();
  if (satuBaris.length <= maksKarakter) {
    return satuBaris;
  }
  return `${satuBaris.slice(0, maksKarakter).trimEnd()}...`;
}

export default function Berita() {
  const [daftarBerita, setDaftarBerita] = useState<BeritaItem[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [modeSimulasi, setModeSimulasi] = useState<ModeTampilan>('normal');

  useEffect(() => {
    document.title = 'Berita & Pengumuman — Desa Tanjungsari';
  }, []);

  const muatBerita = useCallback(async () => {
    setModeSimulasi('normal');
    setSedangMemuat(true);
    setPesanGalat(null);
    try {
      const data = await getBeritaTerbit();
      setDaftarBerita(data);
    } catch {
      setPesanGalat(
        'Daftar berita dan pengumuman tidak dapat dimuat saat ini. Silakan coba muat ulang.',
      );
    } finally {
      setSedangMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatBerita();
  }, [muatBerita]);

  const tampilMemuat = sedangMemuat || modeSimulasi === 'memuat';
  const tampilGagal =
    modeSimulasi === 'gagal'
      ? 'Daftar berita dan pengumuman gagal dimuat. Periksa koneksi internet Anda lalu coba muat ulang.'
      : pesanGalat;
  const dataDitampilkan = modeSimulasi === 'kosong' ? [] : daftarBerita;

  const beritaUtama = dataDitampilkan[0];
  const beritaLainnya = dataDitampilkan.slice(1);

  return (
    <div>
      {/* Kepala Halaman */}
      <section className="border-b border-border-subtle bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full bg-primary-light px-3.5 py-1 text-sm font-semibold text-primary">
              Kabar &amp; Pengumuman
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
            Berita &amp; Pengumuman Desa
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-content-muted sm:text-lg">
            Informasi kegiatan warga, jadwal pelayanan, serta pengumuman resmi
            Pemerintah Desa Tanjungsari.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Panel Pratinjau Variasi Status Data (hanya muncul selama mode data contoh aktif) */}
        {SHOW_DUMMY_LABEL && (
          <div
            aria-label="Pratinjau variasi tampilan status data"
            className="flex flex-col gap-3 rounded-2xl border border-accent/30 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-content-muted">
              <FontAwesomeIcon
                icon={faSliders}
                className="h-4 w-4 text-accent-dark"
                aria-hidden="true"
              />
              <span>Pratinjau variasi tampilan (mode contoh):</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { kode: 'normal', label: 'Berisi' },
                  { kode: 'memuat', label: 'Memuat' },
                  { kode: 'kosong', label: 'Kosong' },
                  { kode: 'gagal', label: 'Gagal memuat' },
                ] as const
              ).map((opsi) => {
                const aktif = modeSimulasi === opsi.kode;
                return (
                  <button
                    key={opsi.kode}
                    type="button"
                    onClick={() => setModeSimulasi(opsi.kode)}
                    aria-pressed={aktif}
                    className={`min-h-[44px] rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                      aktif
                        ? 'bg-primary text-white'
                        : 'border border-border-subtle bg-surface-card text-content hover:bg-primary-light'
                    }`}
                  >
                    {opsi.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Variasi 1: Memuat */}
        {tampilMemuat ? (
          <div
            role="status"
            aria-live="polite"
            className="space-y-5 rounded-2xl border border-border-subtle bg-white p-8 shadow-xs"
          >
            <div className="flex items-center justify-center gap-3 text-base font-semibold text-primary">
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-5 w-5 animate-spin"
                aria-hidden="true"
              />
              <span>Sedang memuat daftar berita dan pengumuman...</span>
            </div>
            <div className="mx-auto max-w-2xl space-y-3 pt-2">
              <div className="h-5 w-3/4 animate-pulse rounded-lg bg-primary-light/70" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-surface-cream" />
              <div className="h-4 w-5/6 animate-pulse rounded-lg bg-surface-cream" />
            </div>
          </div>
        ) : tampilGagal ? (
          /* Variasi 2: Gagal Memuat */
          <StatusMuatData
            jenis="gagal"
            pesan={tampilGagal}
            onMuatUlang={muatBerita}
          />
        ) : !beritaUtama ? (
          /* Variasi 3: Kosong */
          <StatusMuatData
            jenis="kosong"
            pesan="Belum ada berita atau pengumuman yang diterbitkan saat ini."
            onMuatUlang={muatBerita}
          />
        ) : (
          /* Variasi 4: Berisi */
          <div className="space-y-8">
            {/* Pengumuman Terbaru / Utama */}
            <article className="rounded-2xl border border-primary/30 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-white">
                  <FontAwesomeIcon
                    icon={faBullhorn}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <span>Terbaru</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-content-muted">
                  <FontAwesomeIcon
                    icon={faCalendarDays}
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <time dateTime={beritaUtama.dibuat_pada}>
                    {formatTanggalIndonesia(beritaUtama.dibuat_pada)}
                  </time>
                </span>
                <DummyBadge />
              </div>

              <h2 className="mt-4 text-2xl font-bold leading-snug text-content sm:text-3xl">
                <Link
                  to={`/berita/${beritaUtama.id}`}
                  className="transition-colors hover:text-primary"
                >
                  {beritaUtama.judul}
                </Link>
              </h2>

              <p className="mt-3 max-w-3xl text-base leading-relaxed text-content-muted">
                {buatRingkasan(beritaUtama.isi, 240)}
              </p>

              <div className="mt-6">
                <Link
                  to={`/berita/${beritaUtama.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-primary-dark"
                >
                  <span>Baca selengkapnya</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>

            {/* Daftar Berita Lainnya */}
            {beritaLainnya.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {beritaLainnya.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-content-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <FontAwesomeIcon
                            icon={faCalendarDays}
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                          <time dateTime={item.dibuat_pada}>
                            {formatTanggalIndonesia(item.dibuat_pada)}
                          </time>
                        </span>
                        <DummyBadge />
                      </div>

                      <h3 className="mt-3 text-xl font-bold leading-snug text-content">
                        <Link
                          to={`/berita/${item.id}`}
                          className="transition-colors hover:text-primary"
                        >
                          {item.judul}
                        </Link>
                      </h3>

                      <p className="mt-2.5 text-base leading-relaxed text-content-muted">
                        {buatRingkasan(item.isi, 160)}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-border-subtle pt-4">
                      <Link
                        to={`/berita/${item.id}`}
                        className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-primary transition-colors hover:text-primary-dark"
                      >
                        <span>Baca selengkapnya</span>
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
