import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCalendarDays,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import type { BeritaItem } from '../lib/types';
import { formatTanggalIndonesia, getBeritaTerbit } from '../lib/berita';
import { ekstrakTeksPolosBerita } from '../lib/formatBerita';
import { usePageMeta } from '../lib/seo';
import FotoDesa from '../components/FotoDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import StatusMuatData from '../components/StatusMuatData';

function buatRingkasan(isi: string, maksKarakter = 175): string {
  const satuBaris = ekstrakTeksPolosBerita(isi);
  if (satuBaris.length <= maksKarakter) {
    return satuBaris;
  }
  return `${satuBaris.slice(0, maksKarakter).trimEnd()}...`;
}

export default function Berita() {
  usePageMeta(
    'Berita & Pengumuman | Desa Tanjungsari',
    'Daftar pengumuman resmi, agenda kegiatan warga, dan kabar terbaru Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [daftarBerita, setDaftarBerita] = useState<BeritaItem[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  const muatBerita = useCallback(async () => {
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

  const beritaUtama = daftarBerita[0];
  const beritaLainnya = daftarBerita.slice(1);

  return (
    <div>
      <KepalaHalaman
        kicker="Informasi Publik"
        judul="Berita & Pengumuman Desa"
        deskripsi="Informasi kegiatan warga, jadwal pelayanan, serta pengumuman resmi Pemerintah Desa Tanjungsari."
        identitas="berita"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
        {sedangMemuat ? (
          <div
            role="status"
            aria-live="polite"
            className="card-surface rounded-md p-10 text-center"
          >
            <div className="inline-flex items-center gap-3 text-base font-semibold text-primary-text">
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-5 w-5 animate-spin"
                aria-hidden="true"
              />
              <span>Memuat berita dan pengumuman desa...</span>
            </div>
            <p className="mt-2 text-sm text-content-muted">
              Mohon tunggu sebentar, sedang menyiapkan kabar terbaru untuk Anda.
            </p>
          </div>
        ) : pesanGalat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={pesanGalat}
            onMuatUlang={muatBerita}
          />
        ) : daftarBerita.length === 0 ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Saat ini belum ada berita atau pengumuman yang diterbitkan."
            onMuatUlang={muatBerita}
          />
        ) : (
          <div className="space-y-8">
            {/* Sorotan Berita Terbaru: Split Horizontal di Desktop */}
            {beritaUtama && (
              <article className="card-surface group grid grid-cols-1 overflow-hidden rounded-md lg:grid-cols-12">
                <Link
                  to={`/berita/${beritaUtama.id}`}
                  className="block p-3 pb-0 lg:col-span-6 lg:p-4 lg:pr-0"
                >
                  <FotoDesa
                    src={beritaUtama.gambar_url}
                    alt={beritaUtama.judul}
                    width={720}
                    height={450}
                    aspectClass="aspect-[16/10]"
                    prioritasUtama={true}
                    zoomSaatHover={true}
                    className="h-full"
                  />
                </Link>

                <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tracking-wider text-primary-text uppercase">
                      <span>Pengumuman Terbaru</span>
                      <span aria-hidden="true" className="text-border-strong">
                        &bull;
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-content-muted normal-case tracking-normal">
                        <FontAwesomeIcon
                          icon={faCalendarDays}
                          className="h-3.5 w-3.5 text-primary-text"
                          aria-hidden="true"
                        />
                        <time dateTime={beritaUtama.dibuat_pada}>
                          {formatTanggalIndonesia(beritaUtama.dibuat_pada)}
                        </time>
                      </span>
                    </div>

                    <h2 className="mt-3 text-xl font-bold leading-snug text-content sm:text-2xl">
                      <Link
                        to={`/berita/${beritaUtama.id}`}
                        className="transition-colors hover:text-primary-text"
                      >
                        {beritaUtama.judul}
                      </Link>
                    </h2>

                    <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-content-muted">
                      {buatRingkasan(beritaUtama.isi, 210)}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-border-subtle pt-4">
                    <Link
                      to={`/berita/${beritaUtama.id}`}
                      className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
                    >
                      <span>Baca pengumuman lengkap</span>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Daftar Kartu Berita Lainnya (Semua Menggunakan Foto Relevan) */}
            {beritaLainnya.length > 0 && (
              <section aria-labelledby="judul-berita-lainnya">
                <h2
                  id="judul-berita-lainnya"
                  className="mb-4 font-sans text-xs font-bold tracking-widest text-content-muted uppercase"
                >
                  Arsip Kabar &amp; Kegiatan Sebelumnya
                </h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {beritaLainnya.map((item) => (
                    <article
                      key={item.id}
                      className="card-surface group flex flex-col justify-between overflow-hidden rounded-md"
                    >
                      <div>
                        <Link
                          to={`/berita/${item.id}`}
                          className="block p-3 pb-0"
                        >
                          <FotoDesa
                            src={item.gambar_url}
                            alt={item.judul}
                            width={640}
                            height={400}
                            aspectClass="aspect-[16/10]"
                            zoomSaatHover={true}
                          />
                        </Link>

                        <div className="p-5 sm:p-6">
                          <div className="flex items-center gap-2 text-xs font-medium text-content-muted">
                            <FontAwesomeIcon
                              icon={faCalendarDays}
                              className="h-3.5 w-3.5 text-primary-text"
                              aria-hidden="true"
                            />
                            <time dateTime={item.dibuat_pada}>
                              {formatTanggalIndonesia(item.dibuat_pada)}
                            </time>
                          </div>

                          <h3 className="font-editorial mt-2.5 text-lg font-bold leading-snug text-content sm:text-xl">
                            <Link
                              to={`/berita/${item.id}`}
                              className="transition-colors hover:text-primary-text"
                            >
                              {item.judul}
                            </Link>
                          </h3>

                          <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-content-muted">
                            {buatRingkasan(item.isi, 145)}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-border-subtle px-5 py-3.5 sm:px-6">
                        <Link
                          to={`/berita/${item.id}`}
                          className="inline-flex min-h-[38px] items-center gap-2 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
                        >
                          <span>Baca selengkapnya</span>
                          <FontAwesomeIcon
                            icon={faArrowRight}
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
