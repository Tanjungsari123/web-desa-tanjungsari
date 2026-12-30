import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBriefcase,
  faChartColumn,
  faChartPie,
  faGraduationCap,
  faHouse,
  faLayerGroup,
  faMap,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import type { StatistikDesa } from '../lib/types';
import { getStatistikDesa, hitungPersen } from '../lib/statistik';
import { usePageMeta } from '../lib/seo';
import {
  GrafikBatangHorizontal,
  GrafikBatangVertikal,
  GrafikDonutGender,
  type ButirDataGrafik,
} from '../components/GrafikStatistik';
import KepalaHalaman from '../components/KepalaHalaman';
import StatusMuatData from '../components/StatusMuatData';

type TabKelompokMobile = 'demografi' | 'sosial';

export default function Statistik() {
  usePageMeta(
    'Statistik & Infografis | Desa Tanjungsari',
    'Infografis dan grafik demografi penduduk Desa Tanjungsari: komposisi gender, kelompok usia, sebaran penduduk per dusun, tingkat pendidikan, dan pekerjaan utama.',
  );

  const [statistik, setStatistik] = useState<StatistikDesa | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [tabMobile, setTabMobile] = useState<TabKelompokMobile>('demografi');

  const muatStatistik = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const data = await getStatistikDesa();
      setStatistik(data);
    } catch {
      setGalat(
        'Data statistik dan infografis desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatStatistik();
  }, [muatStatistik]);

  const dataUsia: ButirDataGrafik[] = useMemo(() => {
    if (!statistik?.kelompok_usia) return [];
    return statistik.kelompok_usia.map((u) => ({
      label: u.label,
      jumlah: u.jumlah,
      keterangan: u.keterangan,
    }));
  }, [statistik]);

  const dataDusun: ButirDataGrafik[] = useMemo(() => {
    if (!statistik?.sebaran_dusun) return [];
    return statistik.sebaran_dusun
      .filter((d) => d.penduduk > 0 || d.kk > 0)
      .map((d) => ({
        label: d.dusun,
        jumlah: d.penduduk,
        subLabel: `${d.kk} KK`,
        keterangan: `${d.kk.toLocaleString('id-ID')} Kepala Keluarga di ${d.rw} RW`,
      }));
  }, [statistik]);

  const dataPendidikan: ButirDataGrafik[] = useMemo(() => {
    if (!statistik?.tingkat_pendidikan) return [];
    return statistik.tingkat_pendidikan.map((p) => ({
      label: p.label,
      jumlah: p.jumlah,
      keterangan: p.keterangan,
    }));
  }, [statistik]);

  const dataPekerjaan: ButirDataGrafik[] = useMemo(() => {
    if (!statistik?.pekerjaan_utama) return [];
    return statistik.pekerjaan_utama.map((k) => ({
      label: k.label,
      jumlah: k.jumlah,
      keterangan: k.keterangan,
    }));
  }, [statistik]);

  const totalTerdataUsia = useMemo(
    () => dataUsia.reduce((sum, item) => sum + item.jumlah, 0),
    [dataUsia],
  );
  const totalTerdataDusun = useMemo(
    () => dataDusun.reduce((sum, item) => sum + item.jumlah, 0),
    [dataDusun],
  );
  const totalTerdataPendidikan = useMemo(
    () => dataPendidikan.reduce((sum, item) => sum + item.jumlah, 0),
    [dataPendidikan],
  );
  const totalTerdataPekerjaan = useMemo(
    () => dataPekerjaan.reduce((sum, item) => sum + item.jumlah, 0),
    [dataPekerjaan],
  );

  const analisisTurunan = useMemo(() => {
    if (!statistik) return null;

    const rataAnggotaKk =
      statistik.jumlah_kk > 0
        ? (statistik.jumlah_penduduk / statistik.jumlah_kk).toLocaleString(
            'id-ID',
            { minimumFractionDigits: 1, maximumFractionDigits: 1 },
          )
        : '0';

    const luasHa = statistik.luas_wilayah_ha ?? 316.19;
    const kepadatanPerHa =
      luasHa > 0
        ? (statistik.jumlah_penduduk / luasHa).toLocaleString('id-ID', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })
        : '0';

    const jumlahUsiaProduktif = (statistik.kelompok_usia ?? [])
      .filter((u) => /^(15|25|45)/.test(u.label))
      .reduce((sum, u) => sum + u.jumlah, 0);

    const acuanUsia =
      totalTerdataUsia > 0 ? totalTerdataUsia : statistik.jumlah_penduduk;

    const persenProduktif = hitungPersen(jumlahUsiaProduktif, acuanUsia);

    return {
      rataAnggotaKk,
      luasHa,
      kepadatanPerHa,
      jumlahUsiaProduktif,
      persenProduktif,
    };
  }, [statistik, totalTerdataUsia]);

  return (
    <div>
      <KepalaHalaman
        kicker="Data & Demografi"
        judul="Statistik & Infografis Desa"
        deskripsi="Visualisasi data agregat kependudukan, komposisi gender, kelompok usia, sebaran warga per dusun, pendidikan, serta pekerjaan utama di Desa Tanjungsari."
        identitas="statistik"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
          >
            Memuat data statistik dan grafik demografi desa...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatStatistik}
          />
        ) : !statistik ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Data statistik kependudukan Desa Tanjungsari belum tersedia."
            onMuatUlang={muatStatistik}
          />
        ) : (
          <>
            {/* 1. Ringkasan 4 Angka Utama + 3 Indikator Analisis Turunan */}
            <section aria-labelledby="judul-ringkasan-statistik">
              <h2 id="judul-ringkasan-statistik" className="sr-only">
                Ringkasan Angka Utama Kependudukan
              </h2>

              <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-subtle bg-surface lg:grid-cols-4 lg:divide-x lg:divide-border-subtle">
                <div className="border-r border-b border-border-subtle p-4 sm:p-6 lg:border-b-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faUsers}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Jumlah Penduduk</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-4xl">
                      {statistik.jumlah_penduduk.toLocaleString('id-ID')}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      Jiwa
                    </span>
                  </div>
                </div>

                <div className="border-b border-border-subtle p-4 sm:p-6 lg:border-b-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faHouse}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Kepala Keluarga</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-4xl">
                      {statistik.jumlah_kk.toLocaleString('id-ID')}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      KK
                    </span>
                  </div>
                </div>

                <div className="border-r border-border-subtle p-4 sm:p-6">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faMap}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Wilayah Dusun</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-4xl">
                      {statistik.jumlah_dusun}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      Dusun
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-content-muted sm:text-sm">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="h-3.5 w-3.5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <span className="truncate">Rukun Warga</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5 sm:mt-3.5">
                    <span className="font-editorial text-2xl font-bold text-content sm:text-4xl">
                      {statistik.jumlah_rw}
                    </span>
                    <span className="text-xs font-semibold text-primary-text sm:text-sm">
                      RW
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Indikator Infografis Turunan */}
              {analisisTurunan && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="card-surface rounded-md border-l-[3px] border-l-primary px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wider text-primary-text uppercase">
                      Usia Produktif (15 - 64 Thn)
                    </p>
                    <p className="mt-1 text-sm text-content-muted">
                      <strong className="font-editorial text-lg font-bold text-content">
                        {analisisTurunan.persenProduktif}
                      </strong>{' '}
                      ({analisisTurunan.jumlahUsiaProduktif.toLocaleString('id-ID')}{' '}
                      jiwa)
                    </p>
                  </div>

                  <div className="card-surface rounded-md border-l-[3px] border-l-primary px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wider text-primary-text uppercase">
                      Rata-rata Anggota Keluarga
                    </p>
                    <p className="mt-1 text-sm text-content-muted">
                      <strong className="font-editorial text-lg font-bold text-content">
                        {analisisTurunan.rataAnggotaKk}
                      </strong>{' '}
                      jiwa per Kepala Keluarga
                    </p>
                  </div>

                  <div className="card-surface rounded-md border-l-[3px] border-l-primary px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wider text-primary-text uppercase">
                      Kepadatan Penduduk
                    </p>
                    <p className="mt-1 text-sm text-content-muted">
                      <strong className="font-editorial text-lg font-bold text-content">
                        {analisisTurunan.kepadatanPerHa}
                      </strong>{' '}
                      jiwa/Ha (luas &plusmn;
                      {analisisTurunan.luasHa.toLocaleString('id-ID')} Ha)
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* 2. Navigasi Tab Pengelompokan Cepat khusus Layar HP & Tablet (< 1024px) */}
            <div className="lg:hidden">
              <p className="mb-2 text-xs font-bold tracking-wider text-content-muted uppercase">
                Pilih Kelompok Grafik:
              </p>
              <div
                role="tablist"
                aria-label="Kelompok grafik statistik desa"
                className="grid grid-cols-2 gap-2 rounded-md border border-border-subtle bg-surface p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabMobile === 'demografi'}
                  onClick={() => setTabMobile('demografi')}
                  className={`min-h-[42px] rounded px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                    tabMobile === 'demografi'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-surface text-content hover:bg-surface-subtle'
                  }`}
                >
                  Demografi &amp; Dusun (3)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabMobile === 'sosial'}
                  onClick={() => setTabMobile('sosial')}
                  className={`min-h-[42px] rounded px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                    tabMobile === 'sosial'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-surface text-content hover:bg-surface-subtle'
                  }`}
                >
                  Pendidikan &amp; Pekerjaan (2)
                </button>
              </div>
            </div>

            {/* 3. Bento Grid 2 Kolom di Desktop (Tampil Utuh) & Terkelompok di HP */}
            <section
              aria-label="Visualisasi grafik demografi desa"
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              {/* Grafik 1: Komposisi Gender (Donut Chart) */}
              <article
                className={`card-surface flex flex-col justify-between rounded-md p-5 sm:p-7 lg:col-span-5 ${
                  tabMobile === 'demografi' ? 'block' : 'hidden lg:flex'
                }`}
              >
                <div>
                  <div className="mb-5 border-b border-border-subtle pb-3.5">
                    <p className="kicker-editorial">Komposisi Penduduk</p>
                    <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-content sm:text-2xl">
                      <FontAwesomeIcon
                        icon={faChartPie}
                        className="h-4 w-4 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>Perbandingan Gender</span>
                    </h2>
                    <p className="mt-1 text-xs text-content-muted sm:text-sm">
                      Ketuk atau arahkan kursor pada cincin untuk menyorot porsi
                      warga.
                    </p>
                  </div>

                  {statistik.gender ? (
                    <GrafikDonutGender
                      gender={statistik.gender}
                      totalPenduduk={statistik.jumlah_penduduk}
                    />
                  ) : (
                    <p className="text-sm text-content-muted">
                      Rincian data gender belum tersedia.
                    </p>
                  )}
                </div>
              </article>

              {/* Grafik 2: Kelompok Usia (Vertical Bar Chart) */}
              <article
                className={`card-surface flex flex-col justify-between rounded-md p-5 sm:p-7 lg:col-span-7 ${
                  tabMobile === 'demografi' ? 'block' : 'hidden lg:flex'
                }`}
              >
                <div>
                  <div className="mb-5 border-b border-border-subtle pb-3.5">
                    <p className="kicker-editorial">Struktur Umur</p>
                    <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-content sm:text-2xl">
                      <FontAwesomeIcon
                        icon={faChartColumn}
                        className="h-4 w-4 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>Distribusi Kelompok Usia</span>
                    </h2>
                    <p className="mt-1 text-xs text-content-muted sm:text-sm">
                      Sebaran warga dari usia anak-anak, pemuda, usia produktif,
                      hingga lansia
                      {totalTerdataUsia > 0
                        ? ` (${totalTerdataUsia.toLocaleString('id-ID')} jiwa terdata).`
                        : '.'}
                    </p>
                  </div>

                  <GrafikBatangVertikal
                    data={dataUsia}
                    totalAcuan={
                      totalTerdataUsia > 0
                        ? totalTerdataUsia
                        : statistik.jumlah_penduduk
                    }
                  />
                </div>
              </article>

              {/* Grafik 3: Sebaran Penduduk per Dusun (Vertical Bar Chart) */}
              <article
                className={`card-surface flex flex-col justify-between rounded-md p-5 sm:p-7 lg:col-span-5 ${
                  tabMobile === 'demografi' ? 'block' : 'hidden lg:flex'
                }`}
              >
                <div>
                  <div className="mb-5 border-b border-border-subtle pb-3.5">
                    <p className="kicker-editorial">Kewilayahan</p>
                    <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-content sm:text-2xl">
                      <FontAwesomeIcon
                        icon={faMap}
                        className="h-4 w-4 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>Sebaran Warga per Dusun</span>
                    </h2>
                    <p className="mt-1 text-xs text-content-muted sm:text-sm">
                      Perbandingan jumlah jiwa dan Kepala Keluarga di keempat
                      wilayah dusun.
                    </p>
                  </div>

                  {dataDusun.length > 0 ? (
                    <GrafikBatangVertikal
                      data={dataDusun}
                      totalAcuan={
                        totalTerdataDusun > 0
                          ? totalTerdataDusun
                          : statistik.jumlah_penduduk
                      }
                    />
                  ) : (
                    <div className="rounded border border-dashed border-border-strong bg-surface-subtle p-4 text-xs leading-relaxed text-content-muted sm:text-sm">
                      Rincian sebaran jumlah penduduk, KK, dan RW per dusun
                      (Dusun Bojongsoban, Hegarsari, Cicalung, dan Mekarsari;{' '}
                      {statistik.jumlah_rw} RW) belum tercantum dalam dokumen
                      Profil Desa Juli 2025.
                    </div>
                  )}
                </div>
              </article>

              {/* Grafik 4: Tingkat Pendidikan (Horizontal Bar Chart) */}
              <article
                className={`card-surface flex flex-col justify-between rounded-md p-5 sm:p-7 lg:col-span-7 ${
                  tabMobile === 'sosial' ? 'block' : 'hidden lg:flex'
                }`}
              >
                <div>
                  <div className="mb-5 border-b border-border-subtle pb-3.5">
                    <p className="kicker-editorial">Kualitas SDM</p>
                    <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-content sm:text-2xl">
                      <FontAwesomeIcon
                        icon={faGraduationCap}
                        className="h-4 w-4 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>Tingkat Pendidikan Warga</span>
                    </h2>
                    <p className="mt-1 text-xs text-content-muted sm:text-sm">
                      Komposisi latar belakang pendidikan masyarakat Desa
                      Tanjungsari
                      {totalTerdataPendidikan > 0
                        ? ` (${totalTerdataPendidikan.toLocaleString('id-ID')} jiwa terdata).`
                        : '.'}
                    </p>
                  </div>

                  <GrafikBatangHorizontal
                    data={dataPendidikan}
                    totalAcuan={
                      totalTerdataPendidikan > 0
                        ? totalTerdataPendidikan
                        : statistik.jumlah_penduduk
                    }
                  />
                </div>
              </article>

              {/* Grafik 5: Pekerjaan Utama (Horizontal Bar Chart Lebar Penuh 2 Kolom di Desktop) */}
              <article
                className={`card-surface rounded-md p-5 sm:p-7 lg:col-span-12 ${
                  tabMobile === 'sosial' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="mb-5 border-b border-border-subtle pb-3.5">
                  <p className="kicker-editorial">Ekonomi &amp; Aktivitas</p>
                  <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-content sm:text-2xl">
                    <FontAwesomeIcon
                      icon={faBriefcase}
                      className="h-4 w-4 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>Mata Pencaharian &amp; Aktivitas Utama</span>
                  </h2>
                  <p className="mt-1 text-xs text-content-muted sm:text-sm">
                    Sebaran bidang pekerjaan pokok warga Desa Tanjungsari
                    diurutkan dari proporsi terbesar
                    {totalTerdataPekerjaan > 0
                      ? ` (${totalTerdataPekerjaan.toLocaleString('id-ID')} warga tercatat bermata pencaharian).`
                      : '.'}
                  </p>
                </div>

                <GrafikBatangHorizontal
                  data={dataPekerjaan}
                  totalAcuan={
                    totalTerdataPekerjaan > 0
                      ? totalTerdataPekerjaan
                      : statistik.jumlah_penduduk
                  }
                  duaKolomDesktop={true}
                />
              </article>
            </section>

            {/* 4. Catatan Sumber Data & Tautan Peta Wilayah */}
            <section
              aria-label="Keterangan sumber data statistik"
              className="card-surface flex flex-col justify-between gap-4 rounded-md p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="max-w-[66ch] space-y-1">
                <p className="kicker-editorial">
                  Keterangan Data{' '}
                  {statistik.terakhir_diperbarui
                    ? `(${statistik.terakhir_diperbarui})`
                    : ''}
                </p>
                <p className="text-xs leading-relaxed text-content-muted sm:text-sm">
                  {statistik.keterangan ??
                    'Data agregat kependudukan Pemerintah Desa Tanjungsari.'}
                </p>
              </div>

              <Link
                to="/peta-desa"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
              >
                <span>Lihat Peta Sebaran Dusun</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-3.5 w-3.5 text-primary-text"
                  aria-hidden="true"
                />
              </Link>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
