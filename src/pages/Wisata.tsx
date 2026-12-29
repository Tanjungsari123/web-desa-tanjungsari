import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCircleCheck,
  faClock,
  faMapLocationDot,
  faTicket,
} from '@fortawesome/free-solid-svg-icons';
import type { WisataDesaItem } from '../lib/types';
import { usePaginasi } from '../lib/paginasi';
import { getDaftarWisata } from '../lib/wisata';
import { usePageMeta } from '../lib/seo';
import FotoDesa from '../components/FotoDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import ModalDetail from '../components/ModalDetail';
import Pager from '../components/Pager';
import StatusMuatData from '../components/StatusMuatData';

export default function Wisata() {
  usePageMeta(
    'Wisata Desa | Desa Tanjungsari',
    'Potensi wisata alam, agrowisata perdesaan, dan daya tarik budaya edukasi Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [daftarWisata, setDaftarWisata] = useState<WisataDesaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [wisataDipilih, setWisataDipilih] = useState<WisataDesaItem | null>(
    null,
  );
  const refDaftarWisata = useRef<HTMLElement>(null);

  const muatWisata = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const data = await getDaftarWisata();
      setDaftarWisata(data);
    } catch {
      setGalat('Daftar wisata desa gagal dimuat. Silakan coba muat ulang.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatWisata();
  }, [muatWisata]);

  const wisataUtama =
    daftarWisata.find((w) => w.sorotan_utama) ?? daftarWisata[0];
  const wisataLainnya = daftarWisata.filter((w) => w.id !== wisataUtama?.id);
  const halaman = usePaginasi(wisataLainnya);

  const ubahHalamanWisata = (nomor: number) => {
    halaman.setHalaman(nomor);
    refDaftarWisata.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div>
      <KepalaHalaman
        kicker="Potensi Alam & Budaya"
        judul="Wisata Desa Tanjungsari"
        deskripsi="Daya tarik bentang alam perdesaan, agrowisata, dan kegiatan budaya edukasi masyarakat Desa Tanjungsari."
        identitas="wisata"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
          >
            Memuat daftar potensi wisata desa...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatWisata}
          />
        ) : !wisataUtama ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Data potensi wisata Desa Tanjungsari belum tersedia."
            onMuatUlang={muatWisata}
          />
        ) : (
          <>
            {/* Kartu Sorotan Destinasi Utama */}
            <article>
              <button
                type="button"
                onClick={() => setWisataDipilih(wisataUtama)}
                aria-haspopup="dialog"
                aria-label={`Lihat rincian ${wisataUtama.nama_destinasi}`}
                className="card-interaktif group block w-full overflow-hidden rounded-md text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="block p-3 lg:col-span-7">
                    <FotoDesa
                      src={wisataUtama.foto_url}
                      alt={wisataUtama.nama_destinasi}
                      width={900}
                      height={560}
                      aspectClass="aspect-[16/10]"
                      zoomSaatHover={true}
                      prioritasUtama={true}
                    />
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="kicker-editorial">
                          Destinasi Sorotan | {wisataUtama.kategori}
                        </p>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                        >
                          <FontAwesomeIcon
                            icon={faArrowRight}
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          />
                        </span>
                      </div>
                      <h2 className="mt-2 text-2xl font-bold leading-tight text-content transition-colors group-hover:text-primary-text sm:text-3xl">
                        {wisataUtama.nama_destinasi}
                      </h2>
                      <p className="mt-1 text-xs font-semibold text-content-muted">
                        {wisataUtama.dusun}, Desa Tanjungsari
                      </p>
                      <p className="mt-3 text-[15px] leading-[1.7] text-content-muted sm:text-base">
                        {wisataUtama.ringkasan}
                      </p>

                      <dl className="mt-4 space-y-2.5 border-t border-border-subtle pt-4 text-sm">
                        <div className="flex items-start gap-2.5">
                          <dt className="mt-0.5 shrink-0 text-primary-text">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span className="sr-only">Jam kunjung</span>
                          </dt>
                          <dd className="text-content-muted">
                            {wisataUtama.jam_kunjung}
                          </dd>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <dt className="mt-0.5 shrink-0 text-primary-text">
                            <FontAwesomeIcon
                              icon={faTicket}
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span className="sr-only">Tiket masuk</span>
                          </dt>
                          <dd className="text-content-muted">
                            {wisataUtama.tiket_masuk}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              </button>
            </article>

            {/* Grid 2 Kolom Destinasi Lainnya */}
            {wisataLainnya.length > 0 && (
              <section
                ref={refDaftarWisata}
                aria-labelledby="judul-wisata-lainnya"
              >
                <div className="mb-4 sm:mb-5">
                  <p className="kicker-editorial">Jelajahi Lebih Banyak</p>
                  <h2
                    id="judul-wisata-lainnya"
                    className="mt-1.5 text-xl font-bold tracking-tight text-content sm:text-2xl"
                  >
                    Potensi Wisata Lainnya
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
                  {halaman.item.map((wisata) => (
                    <article key={wisata.id} className="h-full">
                      <button
                        type="button"
                        onClick={() => setWisataDipilih(wisata)}
                        aria-haspopup="dialog"
                        aria-label={`Lihat rincian ${wisata.nama_destinasi}`}
                        className="card-interaktif group flex h-full w-full flex-col justify-between overflow-hidden rounded-md text-left"
                      >
                        <div>
                          <div className="block w-full p-3 pb-0">
                            <FotoDesa
                              src={wisata.foto_url}
                              alt={wisata.nama_destinasi}
                              width={720}
                              height={420}
                              aspectClass="aspect-[16/9]"
                              zoomSaatHover={true}
                            />
                          </div>

                          <div className="p-5">
                            <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                              <span className="text-primary-text">
                                {wisata.kategori}
                              </span>
                              <span className="font-semibold text-content-muted normal-case tracking-normal">
                                {wisata.dusun}
                              </span>
                            </div>
                            <h3 className="font-editorial mt-2 text-xl font-bold leading-snug text-content transition-colors group-hover:text-primary-text">
                              {wisata.nama_destinasi}
                            </h3>
                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-content-muted sm:text-[15px]">
                              {wisata.ringkasan}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-5 py-3 text-xs text-content-muted">
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="h-3 w-3 shrink-0 text-primary-text"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {wisata.jam_kunjung}
                            </span>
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
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <Pager
              halaman={halaman.halaman}
              totalHalaman={halaman.totalHalaman}
              onUbahHalaman={ubahHalamanWisata}
              dari={halaman.dari}
              sampai={halaman.sampai}
              total={halaman.total}
              labelItem="destinasi wisata"
              labelNavigasi="Navigasi halaman destinasi wisata"
            />

            {/* Tautan Peta Wilayah */}
            <section
              aria-label="Tautan peta wilayah desa"
              className="card-surface flex flex-col justify-between gap-4 rounded-md p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="max-w-[64ch]">
                <p className="kicker-editorial">Peta Sebaran Wisata</p>
                <p className="mt-1 text-sm leading-relaxed text-content-muted sm:text-base">
                  Lihat seluruh titik potensi wisata beserta fasilitas umum
                  terdekat langsung pada peta batas wilayah desa.
                </p>
              </div>
              <Link
                to="/peta-desa?kategori=wisata"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
              >
                <FontAwesomeIcon
                  icon={faMapLocationDot}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span>Buka Peta Wisata Desa</span>
              </Link>
            </section>
          </>
        )}
      </div>

      {/* Modal Detail Wisata */}
      <ModalDetail
        terbuka={wisataDipilih !== null}
        onTutup={() => setWisataDipilih(null)}
        kicker={
          wisataDipilih
            ? `${wisataDipilih.kategori} | ${wisataDipilih.dusun}`
            : undefined
        }
        judul={wisataDipilih?.nama_destinasi ?? ''}
        subjudul="Potensi Wisata Desa Tanjungsari, Kec. Sukaresik"
      >
        {wisataDipilih && (
          <div className="space-y-5">
            <FotoDesa
              src={wisataDipilih.foto_url}
              alt={wisataDipilih.nama_destinasi}
              width={760}
              height={428}
              aspectClass="aspect-[16/9]"
            />

            <p className="text-sm leading-[1.7] text-content-muted sm:text-base">
              {wisataDipilih.deskripsi_lengkap}
            </p>

            <div className="grid grid-cols-1 gap-3 rounded-md border border-border-subtle bg-surface-subtle p-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary-text uppercase">
                  <FontAwesomeIcon
                    icon={faClock}
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  <span>Jam Kunjung</span>
                </p>
                <p className="mt-1 text-sm text-content">
                  {wisataDipilih.jam_kunjung}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary-text uppercase">
                  <FontAwesomeIcon
                    icon={faTicket}
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  <span>Tiket Masuk</span>
                </p>
                <p className="mt-1 text-sm text-content">
                  {wisataDipilih.tiket_masuk}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h3 className="font-sans text-base font-bold text-content">
                  Daya Tarik
                </h3>
                <ul className="mt-2 space-y-2 border-t border-border-subtle pt-3">
                  {wisataDipilih.daya_tarik.map((butir, indeks) => (
                    <li
                      key={indeks}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-content-muted"
                    >
                      <FontAwesomeIcon
                        icon={faCircleCheck}
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>{butir}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-sans text-base font-bold text-content">
                  Fasilitas
                </h3>
                <ul className="mt-2 space-y-2 border-t border-border-subtle pt-3">
                  {wisataDipilih.fasilitas.map((butir, indeks) => (
                    <li
                      key={indeks}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-content-muted"
                    >
                      <FontAwesomeIcon
                        icon={faCircleCheck}
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>{butir}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <Link
                to={`/peta-desa?titik=${wisataDipilih.id_titik_peta}`}
                onClick={() => setWisataDipilih(null)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active sm:w-auto sm:text-base"
              >
                <FontAwesomeIcon
                  icon={faMapLocationDot}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <span>Lihat lokasi di Peta Wilayah Desa</span>
              </Link>
            </div>
          </div>
        )}
      </ModalDetail>
    </div>
  );
}
