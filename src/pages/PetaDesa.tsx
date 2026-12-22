import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faChevronUp,
  faCompass,
  faLayerGroup,
  faLocationCrosshairs,
  faLocationDot,
  faMagnifyingGlass,
  faMountainSun,
  faRulerCombined,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import type {
  DataWilayahDesa,
  KategoriTitikPeta,
  TitikPetaItem,
} from '../lib/types';
import {
  ambilInfoKategoriPeta,
  DAFTAR_KATEGORI_PETA,
  getDataWilayahDesa,
  getTitikPetaDesa,
} from '../lib/peta';
import { usePageMeta } from '../lib/seo';
import KepalaHalaman from '../components/KepalaHalaman';
import PetaWilayahWrapper from '../components/PetaWilayahWrapper';
import StatusMuatData from '../components/StatusMuatData';

const BATAS_AWAL_MOBILE = 5;

function apakahKategoriValid(nilai: string | null): nilai is KategoriTitikPeta {
  return DAFTAR_KATEGORI_PETA.some((item) => item.kode === nilai);
}

export default function PetaDesa() {
  usePageMeta(
    'Peta Wilayah Desa | Desa Tanjungsari',
    'Peta interaktif batas administratif wilayah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya beserta titik balai desa, dusun, fasilitas umum, UMKM, dan wisata.',
  );

  const [searchParams] = useSearchParams();

  const [dataWilayah, setDataWilayah] = useState<DataWilayahDesa | null>(null);
  const [daftarTitik, setDaftarTitik] = useState<TitikPetaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);

  const [kategoriAktif, setKategoriAktif] = useState<
    KategoriTitikPeta | 'semua'
  >(() => {
    const paramKat = searchParams.get('kategori');
    return apakahKategoriValid(paramKat) ? paramKat : 'semua';
  });

  const [idTitikFokus, setIdTitikFokus] = useState<number | null>(() => {
    const paramTitik = Number(searchParams.get('titik'));
    return Number.isInteger(paramTitik) && paramTitik > 0 ? paramTitik : null;
  });

  const [kataCari, setKataCari] = useState('');
  const [tampilkanSemuaMobile, setTampilkanSemuaMobile] = useState(false);

  const muatDataPeta = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const [wilayah, titik] = await Promise.all([
        getDataWilayahDesa(),
        getTitikPetaDesa(),
      ]);
      setDataWilayah(wilayah);
      setDaftarTitik(titik);
    } catch {
      setGalat(
        'Data peta batas wilayah dan titik lokasi desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatDataPeta();
  }, [muatDataPeta]);

  useEffect(() => {
    const paramKat = searchParams.get('kategori');
    if (apakahKategoriValid(paramKat)) {
      setKategoriAktif(paramKat);
    }
    const paramTitik = Number(searchParams.get('titik'));
    if (Number.isInteger(paramTitik) && paramTitik > 0) {
      setIdTitikFokus(paramTitik);
    }
  }, [searchParams]);

  const titikTersaring = useMemo(() => {
    const kueri = kataCari.trim().toLowerCase();
    return daftarTitik.filter((t) => {
      const cocokKategori =
        kategoriAktif === 'semua' || t.kategori === kategoriAktif;
      if (!cocokKategori) return false;
      if (!kueri) return true;
      return (
        t.nama.toLowerCase().includes(kueri) ||
        t.dusun.toLowerCase().includes(kueri) ||
        t.deskripsi.toLowerCase().includes(kueri) ||
        t.keterangan_lokasi.toLowerCase().includes(kueri)
      );
    });
  }, [daftarTitik, kategoriAktif, kataCari]);

  const pilihTitikDariDaftar = (titik: TitikPetaItem, gulirKePeta: boolean) => {
    if (kategoriAktif !== 'semua' && kategoriAktif !== titik.kategori) {
      setKategoriAktif('semua');
    }
    setIdTitikFokus(null);
    window.requestAnimationFrame(() => {
      setIdTitikFokus(titik.id);
      if (gulirKePeta) {
        document
          .getElementById('kanvas-peta-desa')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const titikMobileDitampilkan =
    tampilkanSemuaMobile || kataCari.trim().length > 0
      ? titikTersaring
      : titikTersaring.slice(0, BATAS_AWAL_MOBILE);

  const sisaTitikMobile = Math.max(
    0,
    titikTersaring.length - titikMobileDitampilkan.length,
  );

  return (
    <div>
      <KepalaHalaman
        kicker="Geografi & Wilayah"
        judul="Peta Wilayah Desa Tanjungsari"
        deskripsi="Peta batas administratif wilayah Desa Tanjungsari, pembagian dusun, serta sebaran fasilitas pelayanan, sentra UMKM, dan potensi wisata desa."
        identitas="peta"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-11 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
          >
            Memuat data geografi dan batas wilayah Desa Tanjungsari...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatDataPeta}
          />
        ) : !dataWilayah ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Data wilayah Desa Tanjungsari belum tersedia."
            onMuatUlang={muatDataPeta}
          />
        ) : (
          <>
            {/* Ringkasan Geografis Wilayah */}
            <section aria-label="Ringkasan data wilayah desa">
              <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-subtle bg-surface lg:grid-cols-4 lg:divide-x lg:divide-border-subtle">
                <div className="border-r border-b border-border-subtle p-4 sm:p-6 lg:border-b-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faRulerCombined}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Luas Wilayah</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-3xl">
                      {dataWilayah.luas_hektare.toLocaleString('id-ID')}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      Ha
                    </span>
                  </div>
                </div>

                <div className="border-b border-border-subtle p-4 sm:p-6 lg:border-b-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Pembagian Dusun</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-3xl">
                      {dataWilayah.jumlah_dusun}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      Dusun ({dataWilayah.jumlah_rw} RW)
                    </span>
                  </div>
                </div>

                <div className="border-r border-border-subtle p-4 sm:p-6">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faMountainSun}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Ketinggian Rata-rata</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-3xl">
                      &plusmn;{dataWilayah.ketinggian_mdpl}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      mdpl
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Titik Terpetakan</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-3xl">
                      {daftarTitik.length}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      Lokasi
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Peta Interaktif + Panel Samping Direktori Lokasi */}
            <section
              id="kanvas-peta-desa"
              aria-labelledby="judul-peta-interaktif"
              className="scroll-mt-20"
            >
              <div className="mb-4 max-w-[65ch] sm:mb-5">
                <p className="kicker-editorial">Peta &amp; Direktori Lokasi</p>
                <h2
                  id="judul-peta-interaktif"
                  className="mt-1.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
                >
                  Batas Wilayah &amp; Sebaran Lokasi Penting
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-content-muted sm:text-base">
                  Saring kategori titik di atas peta atau pilih nama lokasi dari
                  panel daftar untuk menyorot pin lokasi pada peta.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
                {/* Kiri Desktop (8 Kolom): Kanvas Peta */}
                <div className="min-w-0 lg:col-span-8">
                  <PetaWilayahWrapper
                    dataWilayah={dataWilayah}
                    daftarTitik={daftarTitik}
                    kategoriAktif={kategoriAktif}
                    onUbahKategori={(kat) => {
                      setKategoriAktif(kat);
                      setIdTitikFokus(null);
                      setTampilkanSemuaMobile(false);
                    }}
                    idTitikFokus={idTitikFokus}
                    tundaHinggaTerlihat={false}
                  />
                </div>

                {/* Kanan Desktop (4 Kolom) & Ringkasan Berpencarian di HP */}
                <aside
                  aria-label="Direktori titik lokasi desa"
                  className="card-surface flex min-w-0 flex-col overflow-hidden rounded-md lg:col-span-4 lg:max-h-[615px]"
                >
                  <div className="border-b border-border-subtle bg-surface p-3.5 sm:p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-sans text-sm font-bold text-content sm:text-base">
                        Daftar Lokasi ({titikTersaring.length})
                      </h3>
                      <span className="text-[11px] text-content-muted">
                        Klik untuk sorot pin
                      </span>
                    </div>

                    <div className="relative mt-2.5">
                      <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-content-muted"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={kataCari}
                        onChange={(e) => setKataCari(e.target.value)}
                        placeholder="Cari nama lokasi atau dusun..."
                        aria-label="Cari titik lokasi di peta desa"
                        className="min-h-[38px] w-full rounded border border-border-strong bg-surface py-1.5 pr-8 pl-9 text-xs text-content placeholder:text-content-muted focus:border-primary sm:text-sm"
                      />
                      {kataCari && (
                        <button
                          type="button"
                          onClick={() => setKataCari('')}
                          aria-label="Bersihkan pencarian lokasi"
                          className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-content-muted hover:text-content"
                        >
                          <FontAwesomeIcon
                            icon={faXmark}
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {titikTersaring.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-content-muted sm:text-sm">
                      Tidak ada titik lokasi yang cocok dengan pencarian Anda.
                    </div>
                  ) : (
                    <>
                      {/* Daftar Scrollable Penuh di Desktop (lg:) */}
                      <ul className="hidden flex-1 divide-y divide-border-subtle overflow-y-auto lg:block">
                        {titikTersaring.map((titik) => {
                          const info = ambilInfoKategoriPeta(titik.kategori);
                          const aktif = idTitikFokus === titik.id;
                          return (
                            <li key={titik.id}>
                              <button
                                type="button"
                                onClick={() =>
                                  pilihTitikDariDaftar(titik, false)
                                }
                                className={`flex w-full items-start gap-3 border-l-[3px] px-4 py-3 text-left transition-colors ${
                                  aktif
                                    ? 'border-l-accent bg-surface-subtle'
                                    : 'border-l-transparent hover:bg-surface-subtle/70'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-white"
                                  style={{ backgroundColor: info.warnaPin }}
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-3.5 w-3.5 fill-current"
                                  >
                                    <path d={info.svgPathIkon} />
                                  </svg>
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                    <span className="text-primary-text uppercase">
                                      {info.label}
                                    </span>
                                    <span className="shrink-0 text-content-muted">
                                      {titik.dusun}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-sm font-bold leading-snug text-content">
                                    {titik.nama}
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-xs text-content-muted">
                                    {titik.keterangan_lokasi || titik.deskripsi}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Daftar Baris Ringkas di HP & Tablet (< lg): 5 awal + tombol ekspansi */}
                      <div className="lg:hidden">
                        <ul className="divide-y divide-border-subtle">
                          {titikMobileDitampilkan.map((titik) => {
                            const info = ambilInfoKategoriPeta(titik.kategori);
                            const aktif = idTitikFokus === titik.id;
                            return (
                              <li key={titik.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    pilihTitikDariDaftar(titik, true)
                                  }
                                  className={`flex w-full items-center justify-between gap-2.5 border-l-[3px] px-3.5 py-2.5 text-left transition-colors ${
                                    aktif
                                      ? 'border-l-accent bg-surface-subtle'
                                      : 'border-l-transparent hover:bg-surface-subtle'
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <span
                                      aria-hidden="true"
                                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-white"
                                      style={{ backgroundColor: info.warnaPin }}
                                    >
                                      <svg
                                        viewBox="0 0 24 24"
                                        className="h-3.5 w-3.5 fill-current"
                                      >
                                        <path d={info.svgPathIkon} />
                                      </svg>
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-bold text-content">
                                        {titik.nama}
                                      </p>
                                      <p className="truncate text-xs text-content-muted">
                                        {info.label} &bull; {titik.dusun}
                                      </p>
                                    </div>
                                  </div>

                                  <span className="inline-flex shrink-0 items-center gap-1 rounded border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-primary-text">
                                    <FontAwesomeIcon
                                      icon={faLocationCrosshairs}
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>Peta</span>
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        {kataCari.trim().length === 0 &&
                          titikTersaring.length > BATAS_AWAL_MOBILE && (
                            <div className="border-t border-border-subtle bg-surface-subtle p-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setTampilkanSemuaMobile((lama) => !lama)
                                }
                                className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-muted"
                              >
                                <span>
                                  {tampilkanSemuaMobile
                                    ? 'Ringkas daftar lokasi'
                                    : `Lihat ${sisaTitikMobile} lokasi lainnya (${titikTersaring.length} total)`}
                                </span>
                                <FontAwesomeIcon
                                  icon={
                                    tampilkanSemuaMobile
                                      ? faChevronUp
                                      : faChevronDown
                                  }
                                  className="h-3 w-3 text-primary-text"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          )}
                      </div>
                    </>
                  )}
                </aside>
              </div>

              {dataWilayah.catatan_data && (
                <p className="mt-2.5 text-xs leading-relaxed text-content-muted">
                  {dataWilayah.catatan_data}
                </p>
              )}
            </section>

            {/* Tabel Batas Administratif Desa (Utara, Timur, Selatan, Barat) */}
            <section aria-labelledby="judul-batas-administratif">
              <div className="mb-4 max-w-[65ch] sm:mb-5">
                <p className="kicker-editorial">Batas Wilayah</p>
                <h2
                  id="judul-batas-administratif"
                  className="mt-1.5 text-xl font-bold tracking-tight text-content sm:text-2xl"
                >
                  Batas Administratif Desa Tanjungsari
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-content-muted sm:text-base">
                  Daftar wilayah tetangga dan penanda alam yang membatasi Desa
                  Tanjungsari pada empat arah mata angin.
                </p>
              </div>

              <div className="card-surface hidden overflow-hidden rounded-md sm:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface-subtle text-xs font-bold tracking-wider text-content uppercase">
                      <th scope="col" className="px-5 py-3.5">
                        Arah Batas
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        Berbatasan Dengan
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        Kecamatan / Kabupaten
                      </th>
                      <th scope="col" className="px-5 py-3.5">
                        Penanda Alam / Fisik
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {dataWilayah.batas_administratif.map((baris) => (
                      <tr
                        key={baris.arah}
                        className="hover:bg-surface-subtle/60"
                      >
                        <th
                          scope="row"
                          className="whitespace-nowrap px-5 py-3.5 font-bold text-primary-text"
                        >
                          <span className="inline-flex items-center gap-2">
                            <FontAwesomeIcon
                              icon={faCompass}
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Sebelah {baris.arah}</span>
                          </span>
                        </th>
                        <td className="px-5 py-3.5 font-semibold text-content">
                          {baris.berbatasan_dengan}
                        </td>
                        <td className="px-5 py-3.5 text-content-muted">
                          {baris.wilayah_induk}
                        </td>
                        <td className="px-5 py-3.5 text-content-muted">
                          {baris.penanda_batas}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:hidden">
                {dataWilayah.batas_administratif.map((baris) => (
                  <div
                    key={baris.arah}
                    className="card-surface rounded-md border-l-[3px] border-l-primary p-4"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary-text uppercase">
                      <FontAwesomeIcon
                        icon={faCompass}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>Sebelah {baris.arah}</span>
                    </p>
                    <p className="mt-1 text-sm font-bold text-content">
                      {baris.berbatasan_dengan}
                    </p>
                    <p className="mt-0.5 text-xs text-content-muted">
                      {baris.wilayah_induk} &bull; {baris.penanda_batas}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
