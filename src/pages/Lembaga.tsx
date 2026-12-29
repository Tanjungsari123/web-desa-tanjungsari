import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faClipboardList,
  faClock,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import type { LembagaDesaItem } from '../lib/types';
import { getLembagaDesa } from '../lib/lembaga';
import { usePageMeta } from '../lib/seo';
import KepalaHalaman from '../components/KepalaHalaman';
import ModalDetail from '../components/ModalDetail';
import StatusMuatData from '../components/StatusMuatData';

function LogoLembaga({
  logoUrl,
  singkatan,
  namaLembaga,
  ukuran = 'kartu',
}: {
  logoUrl?: string | null;
  singkatan: string;
  namaLembaga: string;
  ukuran?: 'kartu' | 'modal';
}) {
  const [gagalMuat, setGagalMuat] = useState(false);
  const kelasDimensi =
    ukuran === 'modal' ? 'h-16 w-16 text-sm' : 'h-14 w-14 text-xs';

  if (logoUrl && !gagalMuat) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded border border-border-subtle bg-surface p-1.5 ${kelasDimensi}`}
      >
        <img
          src={logoUrl}
          alt={`Logo ${namaLembaga}`}
          loading="lazy"
          onError={() => setGagalMuat(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`font-editorial flex shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle px-1 text-center font-bold tracking-tight text-primary-text ${kelasDimensi}`}
    >
      {singkatan.slice(0, 6)}
    </div>
  );
}

export default function Lembaga() {
  usePageMeta(
    'Lembaga Masyarakat | Desa Tanjungsari',
    'Informasi lembaga kemasyarakatan Desa Tanjungsari: BPD, LPM, TP-PKK, Karang Taruna, BUMDes, dan Posyandu beserta logo, fungsi pelayanan, dan susunan pengurus.',
  );

  const [daftarLembaga, setDaftarLembaga] = useState<LembagaDesaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [lembagaDipilih, setLembagaDipilih] = useState<LembagaDesaItem | null>(
    null,
  );

  const muatData = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const data = await getLembagaDesa();
      setDaftarLembaga(data);
    } catch {
      setGalat(
        'Daftar lembaga masyarakat gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  return (
    <div>
      <KepalaHalaman
        kicker="Kelembagaan Desa"
        judul="Lembaga Masyarakat Desa Tanjungsari"
        deskripsi="Mengenal peran pelayanan, fungsi kemitraan warga, serta susunan pengurus lembaga kemasyarakatan dan badan usaha di lingkungan Desa Tanjungsari."
        identitas="lembaga"
      />

      {/* Daftar Lembaga */}
      <section
        aria-labelledby="judul-daftar-lembaga"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8 lg:py-18"
      >
        <h2 id="judul-daftar-lembaga" className="sr-only">
          Daftar Lembaga Masyarakat Desa
        </h2>

        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
          >
            Memuat daftar lembaga masyarakat...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatData}
          />
        ) : daftarLembaga.length === 0 ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Data lembaga masyarakat Desa Tanjungsari belum tersedia."
            onMuatUlang={muatData}
          />
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {daftarLembaga.map((lembaga, indeks) => {
                const pengurusUtama = lembaga.pengurus[0];
                const nomorUrut = String(indeks + 1).padStart(2, '0');

                return (
                  <article key={lembaga.id} className="h-full">
                    <button
                      type="button"
                      onClick={() => setLembagaDipilih(lembaga)}
                      aria-haspopup="dialog"
                      aria-label={`Lihat peran dan susunan pengurus ${lembaga.nama_lembaga}`}
                      className="card-interaktif group flex h-full w-full flex-col justify-between rounded-md border-l-[3px] border-l-primary p-6 text-left sm:p-7"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-3 border-b border-border-subtle pb-3">
                          <p className="kicker-editorial">{lembaga.kategori}</p>
                          <span className="font-editorial shrink-0 text-sm font-bold tracking-wide text-primary-text">
                            {nomorUrut} / {lembaga.singkatan}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-3.5">
                          <LogoLembaga
                            logoUrl={lembaga.logo_url}
                            singkatan={lembaga.singkatan}
                            namaLembaga={lembaga.nama_lembaga}
                          />
                          <h3 className="font-editorial min-w-0 text-xl font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-2xl">
                            {lembaga.nama_lembaga}
                          </h3>
                        </div>

                        <p className="mt-3.5 text-base leading-[1.7] text-content-muted">
                          {lembaga.deskripsi}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                        <div className="min-w-0 text-sm">
                          {pengurusUtama ? (
                            <p className="truncate">
                              <span className="font-semibold text-content">
                                {pengurusUtama.jabatan}:
                              </span>{' '}
                              <span className="text-content-muted">
                                {pengurusUtama.nama}
                              </span>
                            </p>
                          ) : (
                            <span className="font-semibold text-content-muted">
                              {lembaga.singkatan}
                            </span>
                          )}
                        </div>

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
                );
              })}
            </div>

            {/* Catatan Koordinasi Warga */}
            <div className="card-surface flex flex-col justify-between gap-4 rounded-md p-6 sm:flex-row sm:items-center sm:p-7">
              <div className="max-w-[62ch]">
                <p className="kicker-editorial">Pelayanan &amp; Aspirasi</p>
                <p className="mt-1.5 text-base leading-relaxed text-content-muted">
                  Ingin menyampaikan aspirasi warga atau menanyakan jadwal
                  kegiatan kelembagaan di dusun Anda? Silakan hubungi perangkat
                  desa melalui halaman Kontak &amp; Lokasi.
                </p>
              </div>

              <Link
                to="/kontak"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
              >
                <span>Hubungi Kantor Desa</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Modal Detail Lembaga Masyarakat */}
      <ModalDetail
        terbuka={lembagaDipilih !== null}
        onTutup={() => setLembagaDipilih(null)}
        kicker={
          lembagaDipilih
            ? `${lembagaDipilih.singkatan} | ${lembagaDipilih.kategori}`
            : undefined
        }
        judul={lembagaDipilih?.nama_lembaga ?? ''}
        subjudul="Kelembagaan Desa Tanjungsari, Kec. Sukaresik"
      >
        {lembagaDipilih && (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <LogoLembaga
                logoUrl={lembagaDipilih.logo_url}
                singkatan={lembagaDipilih.singkatan}
                namaLembaga={lembagaDipilih.nama_lembaga}
                ukuran="modal"
              />
              <p className="min-w-0 text-base leading-[1.7] text-content-muted">
                {lembagaDipilih.deskripsi}
              </p>
            </div>

            {/* Rincian Tugas Pokok */}
            <div>
              <h3 className="flex items-center gap-2 font-sans text-base font-bold text-content">
                <FontAwesomeIcon
                  icon={faClipboardList}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span>Rincian Peran dan Fungsi Pelayanan</span>
              </h3>

              {lembagaDipilih.tugas_pokok.length === 0 ? (
                <p className="mt-3 text-sm text-content-muted">
                  Rincian tugas lembaga belum tersedia.
                </p>
              ) : (
                <ol className="mt-3 divide-y divide-border-subtle border-t border-border-subtle">
                  {lembagaDipilih.tugas_pokok.map((tugas, indeks) => (
                    <li
                      key={indeks}
                      className="flex items-start gap-3.5 py-3 text-sm leading-relaxed text-content sm:text-base"
                    >
                      <span className="font-editorial pt-0.5 text-sm font-bold text-primary-text">
                        0{indeks + 1}
                      </span>
                      <span className="min-w-0 text-content-muted">
                        {tugas}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Susunan Pengurus */}
            <div>
              <h3 className="flex items-center gap-2 font-sans text-base text-content">
                <FontAwesomeIcon
                  icon={faUsers}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span className="font-bold">Susunan Pengurus</span>
              </h3>

              {lembagaDipilih.pengurus.length === 0 ? (
                <p className="mt-3 text-sm text-content-muted">
                  Susunan pengurus lembaga belum tersedia.
                </p>
              ) : (
                <dl className="mt-3 divide-y divide-border-subtle rounded-md border border-border-subtle bg-surface">
                  {lembagaDipilih.pengurus.map((item, indeks) => (
                    <div
                      key={indeks}
                      className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <dt className="text-sm font-semibold text-content">
                        {item.jabatan}
                      </dt>
                      <dd className="text-sm text-content-muted sm:text-right">
                        {item.nama}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {/* Jadwal / Sekretariat */}
            <div className="rounded-md border border-border-subtle bg-surface-subtle p-4">
              <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-primary-text uppercase">
                <FontAwesomeIcon
                  icon={faClock}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <span>Koordinasi &amp; Jadwal Layanan</span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-content-muted">
                {lembagaDipilih.jadwal_pelayanan}
              </p>
            </div>
          </div>
        )}
      </ModalDetail>
    </div>
  );
}
