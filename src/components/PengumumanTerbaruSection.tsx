import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCalendarDays,
} from '@fortawesome/free-solid-svg-icons';
import type { BeritaItem } from '../lib/types';
import { formatTanggalIndonesia } from '../lib/berita';
import { ekstrakTeksPolosBerita } from '../lib/formatBerita';
import FotoDesa from './FotoDesa';
import StatusMuatData from './StatusMuatData';

interface PengumumanTerbaruSectionProps {
  daftarBerita: BeritaItem[];
  sedangMemuat: boolean;
  pesanGalat: string | null;
  onMuatUlang: () => void;
}

export default function PengumumanTerbaruSection({
  daftarBerita,
  sedangMemuat,
  pesanGalat,
  onMuatUlang,
}: PengumumanTerbaruSectionProps) {
  const pengumumanUtama = daftarBerita[0];
  const daftarPengumumanLain = daftarBerita.slice(1, 4);

  return (
    <section
      id="pengumuman-terbaru"
      aria-labelledby="judul-pengumuman-terbaru"
      className="border-y border-border-subtle bg-surface-subtle"
    >
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Kepala Section */}
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="max-w-[60ch]">
            <p className="kicker-editorial">Kabar &amp; Kegiatan Warga</p>
            <h2
              id="judul-pengumuman-terbaru"
              className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
            >
              Pengumuman terbaru
            </h2>
            <p className="mt-2 text-base leading-relaxed text-content-muted">
              Informasi resmi dan jadwal kegiatan terbaru Pemerintah Desa
              Tanjungsari.
            </p>
          </div>

          <Link
            to="/berita"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-muted sm:self-auto"
          >
            <span>Lihat semua berita</span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="h-3.5 w-3.5 text-primary-text"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Isi Section Berdasarkan Status Data */}
        {sedangMemuat ? (
          <div className="card-surface rounded-md p-8 text-center text-base text-content-muted">
            Memuat pengumuman terbaru...
          </div>
        ) : pesanGalat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={pesanGalat}
            onMuatUlang={onMuatUlang}
          />
        ) : !pengumumanUtama ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Belum ada pengumuman terbaru yang diterbitkan saat ini."
            onMuatUlang={onMuatUlang}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Satu Pengumuman Utama */}
            <article className="lg:col-span-7">
              <Link
                to={`/berita/${pengumumanUtama.id}`}
                className="card-interaktif group flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-md"
              >
                <div>
                  <div className="block p-3 pb-0">
                    <FotoDesa
                      src={pengumumanUtama.gambar_url}
                      alt={pengumumanUtama.judul}
                      width={720}
                      height={405}
                      aspectClass="aspect-[16/9]"
                      zoomSaatHover={true}
                    />
                  </div>

                  <div className="p-5 sm:p-6">
                    <p className="kicker-editorial">Sorotan Utama</p>

                    <h3 className="font-editorial mt-2.5 text-xl font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-2xl">
                      {pengumumanUtama.judul}
                    </h3>

                    <p className="mt-3 line-clamp-3 max-w-[65ch] text-base leading-relaxed text-content-muted">
                      {ekstrakTeksPolosBerita(pengumumanUtama.isi)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-5 py-3 sm:px-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faCalendarDays}
                      className="h-3.5 w-3.5 text-primary-text"
                      aria-hidden="true"
                    />
                    <time dateTime={pengumumanUtama.dibuat_pada}>
                      {formatTanggalIndonesia(pengumumanUtama.dibuat_pada)}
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

            {/* Tiga Kartu Berita Pendamping Lengkap dengan Foto Relevan */}
            <div className="card-surface flex min-w-0 flex-col justify-between rounded-md p-5 sm:p-6 lg:col-span-5">
              <div>
                <h3 className="border-b border-border-subtle pb-3 font-sans text-xs font-bold tracking-widest text-content-muted uppercase">
                  Berita Kegiatan Lainnya
                </h3>

                {daftarPengumumanLain.length === 0 ? (
                  <p className="mt-4 text-base text-content-muted">
                    Tidak ada pengumuman tambahan.
                  </p>
                ) : (
                  <ul className="divide-y divide-border-subtle">
                    {daftarPengumumanLain.map((item) => (
                      <li key={item.id} className="py-2 last:pb-0">
                        <Link
                          to={`/berita/${item.id}`}
                          className="group -mx-2 flex items-center gap-3.5 rounded px-2 py-2 transition-colors hover:bg-surface-subtle/80"
                        >
                          <div className="w-24 shrink-0 sm:w-28">
                            <FotoDesa
                              src={item.gambar_url}
                              alt={item.judul}
                              width={320}
                              height={240}
                              aspectClass="aspect-[4/3]"
                              zoomSaatHover={true}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-content-muted">
                              <FontAwesomeIcon
                                icon={faCalendarDays}
                                className="h-3 w-3 text-primary-text"
                                aria-hidden="true"
                              />
                              <time dateTime={item.dibuat_pada}>
                                {formatTanggalIndonesia(item.dibuat_pada)}
                              </time>
                            </div>
                            <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-[15px]">
                              {item.judul}
                            </p>
                          </div>

                          <FontAwesomeIcon
                            icon={faArrowRight}
                            className="h-3 w-3 shrink-0 text-content-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary-text"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-4 border-t border-border-subtle pt-3.5">
                <Link
                  to="/berita"
                  className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
                >
                  <span>Buka seluruh arsip berita</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
