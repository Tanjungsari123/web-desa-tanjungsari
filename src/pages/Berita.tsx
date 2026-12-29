import { useCallback, useEffect, useRef, useState } from 'react';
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
import { usePaginasi } from '../lib/paginasi';
import { usePageMeta } from '../lib/seo';
import FotoDesa from '../components/FotoDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import Pager from '../components/Pager';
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
  const refArsip = useRef<HTMLElement>(null);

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
  const halaman = usePaginasi(beritaLainnya);

  const ubahHalamanArsip = (nomor: number) => {
    halaman.setHalaman(nomor);
    refArsip.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
              <article>
                <Link
                  to={`/berita/${beritaUtama.id}`}
                  className="card-interaktif group grid grid-cols-1 overflow-hidden rounded-md lg:grid-cols-12"
                >
                  <div className="block p-3 pb-0 lg:col-span-6 lg:p-4 lg:pr-0">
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
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:p-8">
                    <div>
                      <p className="kicker-editorial">Pengumuman Terbaru</p>

                      <h2 className="mt-3 text-xl font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-2xl">
                        {beritaUtama.judul}
                      </h2>

                      <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-content-muted">
                        {buatRingkasan(beritaUtama.isi, 210)}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-2 border-t border-border-subtle pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-content-muted sm:text-sm">
                        <FontAwesomeIcon
                          icon={faCalendarDays}
                          className="h-3.5 w-3.5 text-primary-text"
                          aria-hidden="true"
                        />
                        <time dateTime={beritaUtama.dibuat_pada}>
                          {formatTanggalIndonesia(beritaUtama.dibuat_pada)}
                        </time>
                      </span>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                      >
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            )}

            {/* Daftar Kartu Berita Lainnya (Semua Menggunakan Foto Relevan) */}
            {beritaLainnya.length > 0 && (
              <section ref={refArsip} aria-labelledby="judul-berita-lainnya">
                <h2
                  id="judul-berita-lainnya"
                  className="mb-4 font-sans text-xs font-bold tracking-widest text-content-muted uppercase"
                >
                  Arsip Kabar &amp; Kegiatan Sebelumnya
                </h2>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {halaman.item.map((item) => (
                    <article key={item.id} className="h-full">
                      <Link
                        to={`/berita/${item.id}`}
                        className="card-interaktif group flex h-full flex-col justify-between overflow-hidden rounded-md"
                      >
                        <div>
                          <div className="block p-3 pb-0">
                            <FotoDesa
                              src={item.gambar_url}
                              alt={item.judul}
                              width={640}
                              height={400}
                              aspectClass="aspect-[16/10]"
                              zoomSaatHover={true}
                            />
                          </div>

                          <div className="p-5 sm:p-6">
                            <h3 className="font-editorial text-lg font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-xl">
                              {item.judul}
                            </h3>

                            <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-content-muted">
                              {buatRingkasan(item.isi, 145)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-5 py-3 sm:px-6">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-content-muted">
                            <FontAwesomeIcon
                              icon={faCalendarDays}
                              className="h-3.5 w-3.5 text-primary-text"
                              aria-hidden="true"
                            />
                            <time dateTime={item.dibuat_pada}>
                              {formatTanggalIndonesia(item.dibuat_pada)}
                            </time>
                          </span>

                          <span
                            aria-hidden="true"
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                          >
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                            />
                          </span>
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <Pager
              halaman={halaman.halaman}
              totalHalaman={halaman.totalHalaman}
              onUbahHalaman={ubahHalamanArsip}
              dari={halaman.dari}
              sampai={halaman.sampai}
              total={halaman.total}
              labelItem="arsip berita"
              labelNavigasi="Navigasi halaman arsip berita"
            />
          </div>
        )}
      </div>
    </div>
  );
}
