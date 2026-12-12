import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBullhorn,
  faCalendarDays,
} from '@fortawesome/free-solid-svg-icons';
import type { BeritaItem } from '../lib/types';
import { formatTanggalIndonesia } from '../lib/berita';
import DummyBadge from './DummyBadge';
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
      className="border-y border-border-subtle bg-white/70"
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Kepala Section */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="judul-pengumuman-terbaru"
                className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
              >
                Pengumuman terbaru
              </h2>
              <DummyBadge />
            </div>
            <p className="mt-1 text-base text-content-muted">
              Informasi resmi dan jadwal kegiatan terbaru di Desa Tanjungsari.
            </p>
          </div>

          <Link
            to="/berita"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-3 py-2 text-base font-semibold text-primary transition-colors hover:bg-primary-light sm:self-auto"
          >
            <span>Lihat semua berita</span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="h-4 w-4"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Isi Section Berdasarkan Status Data */}
        {sedangMemuat ? (
          <div className="rounded-2xl border border-border-subtle bg-white p-8 text-center text-base text-content-muted">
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
            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-primary/25 bg-white p-6 shadow-sm sm:p-7 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-white">
                    <FontAwesomeIcon
                      icon={faBullhorn}
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    <span>Pengumuman Utama</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-content-muted">
                    <FontAwesomeIcon
                      icon={faCalendarDays}
                      className="h-3.5 w-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <time dateTime={pengumumanUtama.dibuat_pada}>
                      {formatTanggalIndonesia(pengumumanUtama.dibuat_pada)}
                    </time>
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold leading-snug text-content sm:text-2xl">
                  <Link
                    to={`/berita/${pengumumanUtama.id}`}
                    className="transition-colors hover:text-primary"
                  >
                    {pengumumanUtama.judul}
                  </Link>
                </h3>

                <p className="mt-3 line-clamp-4 text-base leading-relaxed text-content-muted">
                  {pengumumanUtama.isi.replace(/\s+/g, ' ').trim()}
                </p>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4">
                <Link
                  to={`/berita/${pengumumanUtama.id}`}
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

            {/* Tiga Daftar Teks Pengumuman */}
            <div className="min-w-0 rounded-2xl border border-border-subtle bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
              <h3 className="text-base font-bold tracking-wide text-content-muted uppercase">
                Pengumuman Lainnya
              </h3>

              {daftarPengumumanLain.length === 0 ? (
                <p className="mt-4 text-base text-content-muted">
                  Tidak ada pengumuman tambahan.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-border-subtle">
                  {daftarPengumumanLain.map((item) => (
                    <li key={item.id} className="py-3.5 first:pt-2 last:pb-1">
                      <Link
                        to={`/berita/${item.id}`}
                        className="group block min-h-[44px] rounded-lg py-1 transition-colors"
                      >
                        <div className="flex items-center gap-1.5 text-sm font-medium text-content-muted">
                          <FontAwesomeIcon
                            icon={faCalendarDays}
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                          <time dateTime={item.dibuat_pada}>
                            {formatTanggalIndonesia(item.dibuat_pada)}
                          </time>
                        </div>
                        <p className="mt-1 text-base font-semibold leading-snug text-content transition-colors group-hover:text-primary">
                          {item.judul}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
