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
import { usePageMeta } from '../lib/seo';
import DummyBadge from '../components/DummyBadge';
import FotoDesa from '../components/FotoDesa';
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
  usePageMeta(
    'Berita & Pengumuman — Desa Tanjungsari',
    'Daftar pengumuman resmi, agenda kegiatan warga, dan kabar terbaru Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [daftarBerita, setDaftarBerita] = useState<BeritaItem[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [modeSimulasi, setModeSimulasi] = useState<ModeTampilan>('normal');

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
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full border border-border-subtle bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary-text">
              Kabar &amp; Pengumuman
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content sm:text-4xl lg:text-[2.75rem]">
            Berita &amp; Pengumuman Desa
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
            Informasi kegiatan warga, jadwal pelayanan, serta pengumuman resmi
            Pemerintah Desa Tanjungsari.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Panel Pratinjau Variasi Status Data (hanya muncul selama mode data contoh aktif) */}
        {SHOW_DUMMY_LABEL && (
          <div
            aria-label="Pratinjau variasi tampilan status data"
            className="card-surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-content-muted">
              <FontAwesomeIcon
                icon={faSliders}
                className="h-4 w-4 text-accent-text"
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
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border-strong bg-surface-subtle text-content hover:bg-surface-muted'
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
            className="card-surface space-y-5 rounded-2xl p-8"
          >
            <div className="flex items-center justify-center gap-3 text-base font-semibold text-primary-text">
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-5 w-5 animate-spin"
                aria-hidden="true"
              />
              <span>Sedang memuat daftar berita dan pengumuman...</span>
            </div>
            <div className="mx-auto max-w-2xl space-y-3 pt-2">
              <div className="h-5 w-3/4 animate-pulse rounded-lg bg-primary-soft" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-surface-subtle" />
              <div className="h-4 w-5/6 animate-pulse rounded-lg bg-surface-subtle" />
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
          <div className="space-y-10">
            {/* Pengumuman Terbaru / Utama */}
            <article className="card-elevated group overflow-hidden rounded-2xl p-6 sm:p-8">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-5">
                  <Link to={`/berita/${beritaUtama.id}`} className="block">
                    <FotoDesa
                      src={beritaUtama.gambar_url}
                      alt={`Ilustrasi untuk ${beritaUtama.judul}`}
                      width={960}
                      height={600}
                      aspectClass="aspect-[16/10]"
                      zoomSaatHover={true}
                      labelPlaceholder="Foto pengumuman belum tersedia"
                    />
                  </Link>
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-primary-foreground">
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
                        className="h-3.5 w-3.5 text-primary-text"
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
                      className="transition-colors hover:text-primary-text"
                    >
                      {beritaUtama.judul}
                    </Link>
                  </h2>

                  <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-content-muted">
                    {buatRingkasan(beritaUtama.isi, 220)}
                  </p>

                  <div className="mt-6">
                    <Link
                      to={`/berita/${beritaUtama.id}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                    >
                      <span>Baca selengkapnya</span>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </article>

            {/* Daftar Berita Lainnya */}
            {beritaLainnya.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {beritaLainnya.map((item) => (
                  <article
                    key={item.id}
                    className="card-surface group flex flex-col justify-between overflow-hidden rounded-2xl transition-all duration-300 hover:border-border-strong"
                  >
                    <div>
                      <Link to={`/berita/${item.id}`} className="block p-3 pb-0">
                        <FotoDesa
                          src={item.gambar_url}
                          alt={`Ilustrasi untuk ${item.judul}`}
                          width={960}
                          height={600}
                          aspectClass="aspect-[16/10]"
                          zoomSaatHover={true}
                          labelPlaceholder="Foto berita belum tersedia"
                        />
                      </Link>

                      <div className="p-6">
                        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-content-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <FontAwesomeIcon
                              icon={faCalendarDays}
                              className="h-3.5 w-3.5 text-primary-text"
                              aria-hidden="true"
                            />
                            <time dateTime={item.dibuat_pada}>
                              {formatTanggalIndonesia(item.dibuat_pada)}
                            </time>
                          </span>
                          <DummyBadge />
                        </div>

                        <h3 className="font-editorial mt-3 text-xl font-bold leading-snug text-content">
                          <Link
                            to={`/berita/${item.id}`}
                            className="transition-colors hover:text-primary-text"
                          >
                            {item.judul}
                          </Link>
                        </h3>

                        <p className="mt-2.5 text-base leading-relaxed text-content-muted">
                          {buatRingkasan(item.isi, 150)}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-border-subtle px-6 py-4">
                      <Link
                        to={`/berita/${item.id}`}
                        className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-primary-text underline-offset-4 hover:underline"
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
