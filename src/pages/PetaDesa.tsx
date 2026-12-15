import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCompass,
  faLayerGroup,
  faLocationCrosshairs,
  faLocationDot,
  faMountainSun,
  faRulerCombined,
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
    if (kategoriAktif === 'semua') {
      return daftarTitik;
    }
    return daftarTitik.filter((t) => t.kategori === kategoriAktif);
  }, [daftarTitik, kategoriAktif]);

  const pilihTitikDariDaftar = (titik: TitikPetaItem) => {
    if (kategoriAktif !== 'semua' && kategoriAktif !== titik.kategori) {
      setKategoriAktif('semua');
    }
    setIdTitikFokus(null);
    window.requestAnimationFrame(() => {
      setIdTitikFokus(titik.id);
      document
        .getElementById('kanvas-peta-desa')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div>
      <KepalaHalaman
        kicker="Geografi & Wilayah"
        judul="Peta Wilayah Desa Tanjungsari"
        deskripsi="Peta batas administratif wilayah Desa Tanjungsari, pembagian dusun, serta sebaran fasilitas pelayanan, sentra UMKM, dan potensi wisata desa."
        identitas="peta"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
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
            {/* Ringkasan Geografis Wilayah (Grid 2x2 di HP, 4 Kolom di Desktop) */}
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

            {/* Peta Interaktif Utama */}
            <section
              id="kanvas-peta-desa"
              aria-labelledby="judul-peta-interaktif"
              className="scroll-mt-20"
            >
              <div className="mb-4 max-w-[65ch] sm:mb-5">
                <p className="kicker-editorial">Peta Interaktif</p>
                <h2
                  id="judul-peta-interaktif"
                  className="mt-1.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
                >
                  Batas Wilayah &amp; Sebaran Lokasi Penting
                </h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-content-muted sm:text-base">
                  Saring kategori titik di atas peta atau ketuk penanda untuk
                  melihat keterangan lokasi dan tautan arah Google Maps.
                </p>
              </div>

              <PetaWilayahWrapper
                dataWilayah={dataWilayah}
                daftarTitik={daftarTitik}
                kategoriAktif={kategoriAktif}
                onUbahKategori={(kat) => {
                  setKategoriAktif(kat);
                  setIdTitikFokus(null);
                }}
                idTitikFokus={idTitikFokus}
                tundaHinggaTerlihat={false}
              />

              <p className="mt-2.5 text-xs leading-relaxed text-content-muted">
                * {dataWilayah.catatan_data}
              </p>
            </section>

            {/* Direktori Titik Lokasi (Sinkron dengan Filter) */}
            <section aria-labelledby="judul-direktori-titik">
              <div className="mb-4 flex flex-col gap-1 sm:mb-5 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <p className="kicker-editorial">Daftar Titik Lokasi</p>
                  <h2
                    id="judul-direktori-titik"
                    className="mt-1.5 text-xl font-bold tracking-tight text-content sm:text-2xl"
                  >
                    Lokasi pada Kategori Terpilih ({titikTersaring.length})
                  </h2>
                </div>
                <p className="text-xs text-content-muted sm:text-sm">
                  Pilih salah satu kartu untuk memusatkan peta ke lokasi
                  tersebut
                </p>
              </div>

              {titikTersaring.length === 0 ? (
                <div className="card-surface rounded-md p-6 text-center text-sm text-content-muted">
                  Belum ada titik lokasi untuk kategori ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {titikTersaring.map((titik) => {
                    const info = ambilInfoKategoriPeta(titik.kategori);
                    const sedangFokus = idTitikFokus === titik.id;

                    return (
                      <article
                        key={titik.id}
                        className={`card-surface flex flex-col justify-between rounded-md border-l-[3px] p-4 transition-colors sm:p-5 ${
                          sedangFokus
                            ? 'border-l-accent bg-surface-subtle'
                            : 'border-l-primary'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                            <span className="text-primary-text">
                              {info.label}
                            </span>
                            <span className="font-semibold text-content-muted normal-case tracking-normal">
                              {titik.dusun}
                            </span>
                          </div>

                          <h3 className="mt-1.5 font-sans text-base font-bold leading-snug text-content">
                            {titik.nama}
                          </h3>

                          <p className="mt-1.5 text-sm leading-relaxed text-content-muted">
                            {titik.deskripsi}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                          <span className="truncate text-xs text-content-muted">
                            {titik.keterangan_lokasi}
                          </span>

                          <button
                            type="button"
                            onClick={() => pilihTitikDariDaftar(titik)}
                            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded border border-border-strong bg-surface px-2.5 py-1 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
                          >
                            <FontAwesomeIcon
                              icon={faLocationCrosshairs}
                              className="h-3 w-3 text-primary-text"
                              aria-hidden="true"
                            />
                            <span>Lihat di peta</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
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

              {/* Tampilan Tabel di Tablet & Desktop */}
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
                      <tr key={baris.arah} className="hover:bg-surface-subtle/60">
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

              {/* Tampilan Kartu Ringkas 2x2 / Vertikal Padat di Layar HP */}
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
