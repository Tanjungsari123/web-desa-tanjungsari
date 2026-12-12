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
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        {/* Kepala Section */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[60ch]">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="judul-pengumuman-terbaru"
                className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
              >
                Pengumuman terbaru
              </h2>
              <DummyBadge />
            </div>
            <p className="mt-2 text-base leading-relaxed text-content-muted">
              Informasi resmi dan jadwal kegiatan terbaru Pemerintah Desa
              Tanjungsari.
            </p>
          </div>

          <Link
            to="/berita"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-border-strong bg-surface px-4 py-2 text-base font-semibold text-primary-text transition-colors hover:bg-surface-muted sm:self-auto"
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
          <div className="card-surface rounded-2xl p-8 text-center text-base text-content-muted">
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
            <article className="card-elevated group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl lg:col-span-7">
              <div>
                <Link to={`/berita/${pengumumanUtama.id}`} className="block p-3 pb-0">
                  <FotoDesa
                    src={pengumumanUtama.gambar_url}
                    alt={`Ilustrasi untuk ${pengumumanUtama.judul}`}
                    width={960}
                    height={540}
                    aspectClass="aspect-[16/9]"
                    zoomSaatHover={true}
                    labelPlaceholder="Foto pengumuman belum tersedia"
                  />
                </Link>

                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-primary-foreground">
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
                        className="h-3.5 w-3.5 text-primary-text"
                        aria-hidden="true"
                      />
                      <time dateTime={pengumumanUtama.dibuat_pada}>
                        {formatTanggalIndonesia(pengumumanUtama.dibuat_pada)}
                      </time>
                    </span>
                  </div>

                  <h3 className="font-editorial mt-4 text-xl font-bold leading-snug text-content sm:text-2xl">
                    <Link
                      to={`/berita/${pengumumanUtama.id}`}
                      className="transition-colors hover:text-primary-text"
                    >
                      {pengumumanUtama.judul}
                    </Link>
                  </h3>

                  <p className="mt-3 line-clamp-3 max-w-[65ch] text-base leading-relaxed text-content-muted">
                    {pengumumanUtama.isi.replace(/\s+/g, ' ').trim()}
                  </p>
                </div>
              </div>

              <div className="border-t border-border-subtle px-6 py-4 sm:px-7">
                <Link
                  to={`/berita/${pengumumanUtama.id}`}
                  className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-primary-text underline-offset-4 transition-colors hover:underline"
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
            <div className="card-surface flex min-w-0 flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
              <div>
                <h3 className="font-sans text-xs font-bold tracking-wider text-content-muted uppercase">
                  Pengumuman Lainnya
                </h3>

                {daftarPengumumanLain.length === 0 ? (
                  <p className="mt-4 text-base text-content-muted">
                    Tidak ada pengumuman tambahan.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-border-subtle">
                    {daftarPengumumanLain.map((item) => (
                      <li key={item.id} className="py-4 first:pt-1 last:pb-1">
                        <Link
                          to={`/berita/${item.id}`}
                          className="group block min-h-[44px] rounded-lg py-1 transition-colors"
                        >
                          <div className="flex items-center gap-1.5 text-sm font-medium text-content-muted">
                            <FontAwesomeIcon
                              icon={faCalendarDays}
                              className="h-3.5 w-3.5 text-primary-text"
                              aria-hidden="true"
                            />
                            <time dateTime={item.dibuat_pada}>
                              {formatTanggalIndonesia(item.dibuat_pada)}
                            </time>
                          </div>
                          <p className="mt-1.5 text-base font-semibold leading-snug text-content transition-colors group-hover:text-primary-text">
                            {item.judul}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4">
                <Link
                  to="/berita"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
                >
                  <span>Buka arsip berita desa</span>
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
