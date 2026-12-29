import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCircleCheck,
  faCircleInfo,
  faComments,
  faLocationDot,
  faMagnifyingGlass,
  faMapLocationDot,
  faStore,
  faTag,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import type { KategoriUmkm, UmkmItem } from '../lib/types';
import { DAFTAR_KATEGORI_UMKM, getDaftarUmkm } from '../lib/umkm';
import { buatTautanWhatsApp } from '../lib/infoDesa';
import { usePaginasi } from '../lib/paginasi';
import { usePageMeta } from '../lib/seo';
import FotoDesa from '../components/FotoDesa';
import KepalaHalaman from '../components/KepalaHalaman';
import ModalDetail from '../components/ModalDetail';
import Pager from '../components/Pager';
import StatusMuatData from '../components/StatusMuatData';

export default function Umkm() {
  usePageMeta(
    'UMKM Unggulan | Desa Tanjungsari',
    'Katalog produk UMKM unggulan, olahan kuliner pangan, kerajinan anyaman bambu, dan hasil pertanian warga Desa Tanjungsari, Kecamatan Sukaresik.',
  );

  const [daftarUmkm, setDaftarUmkm] = useState<UmkmItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);

  const [kategoriAktif, setKategoriAktif] = useState<KategoriUmkm | 'Semua'>(
    'Semua',
  );
  const [kataKunci, setKataKunci] = useState('');
  const [produkDipilih, setProdukDipilih] = useState<UmkmItem | null>(null);
  const [infoWaPlaceholder, setInfoWaPlaceholder] = useState(false);
  const refKatalog = useRef<HTMLElement>(null);

  const muatUmkm = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const data = await getDaftarUmkm();
      setDaftarUmkm(data);
    } catch {
      setGalat(
        'Katalog produk UMKM desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatUmkm();
  }, [muatUmkm]);

  const bukaModalProduk = (produk: UmkmItem) => {
    setInfoWaPlaceholder(false);
    setProdukDipilih(produk);
  };

  const tutupModalProduk = () => {
    setProdukDipilih(null);
    setInfoWaPlaceholder(false);
  };

  const hitungKategori = useMemo(() => {
    const peta: Record<string, number> = { Semua: daftarUmkm.length };
    for (const kat of DAFTAR_KATEGORI_UMKM) {
      peta[kat] = daftarUmkm.filter((item) => item.kategori === kat).length;
    }
    return peta;
  }, [daftarUmkm]);

  const produkTersaring = useMemo(() => {
    const kueri = kataKunci.trim().toLowerCase();
    return daftarUmkm.filter((item) => {
      const cocokKategori =
        kategoriAktif === 'Semua' || item.kategori === kategoriAktif;
      if (!cocokKategori) return false;
      if (!kueri) return true;
      return (
        item.nama_produk.toLowerCase().includes(kueri) ||
        item.pelaku_usaha.toLowerCase().includes(kueri) ||
        item.dusun.toLowerCase().includes(kueri) ||
        item.ringkasan.toLowerCase().includes(kueri)
      );
    });
  }, [daftarUmkm, kategoriAktif, kataKunci]);

  const halaman = usePaginasi(
    produkTersaring,
    `${kategoriAktif}|${kataKunci}`,
  );

  const ubahHalamanKatalog = (nomor: number) => {
    halaman.setHalaman(nomor);
    refKatalog.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tautanWaProduk = produkDipilih
    ? buatTautanWhatsApp(
        produkDipilih.nomor_whatsapp,
        `Assalamualaikum, saya melihat katalog UMKM di website Desa Tanjungsari dan ingin menanyakan produk "${produkDipilih.nama_produk}".`,
      )
    : null;

  return (
    <div>
      <KepalaHalaman
        kicker="Potensi Ekonomi"
        judul="UMKM Unggulan Desa Tanjungsari"
        deskripsi="Direktori produk usaha mikro, kuliner olahan lokal, hasil pertanian, dan kerajinan anyaman tangan warga Desa Tanjungsari."
        identitas="umkm"
      />

      <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        {memuat ? (
          <div
            role="status"
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
          >
            Memuat katalog produk UMKM warga...
          </div>
        ) : galat ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galat}
            onMuatUlang={muatUmkm}
          />
        ) : daftarUmkm.length === 0 ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Katalog produk UMKM Desa Tanjungsari belum tersedia."
            onMuatUlang={muatUmkm}
          />
        ) : (
          <>
            {/* Bilah Pencarian Cepat & Filter 4 Kategori */}
            <section
              aria-label="Pencarian dan filter kategori UMKM"
              className="card-surface space-y-3.5 rounded-md p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Input Pencarian Cepat */}
                <div className="relative w-full lg:max-w-sm">
                  <label htmlFor="cari-produk-umkm" className="sr-only">
                    Cari nama produk, pelaku usaha, atau dusun
                  </label>
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-content-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="cari-produk-umkm"
                    type="search"
                    value={kataKunci}
                    onChange={(e) => setKataKunci(e.target.value)}
                    placeholder="Cari produk, pelaku usaha, atau dusun..."
                    className="min-h-[42px] w-full rounded border border-border-strong bg-surface py-2 pr-9 pl-9 text-sm text-content placeholder:text-content-muted focus:border-primary"
                  />
                  {kataKunci && (
                    <button
                      type="button"
                      onClick={() => setKataKunci('')}
                      aria-label="Bersihkan kata kunci pencarian"
                      className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-content-muted hover:bg-surface-subtle hover:text-content"
                    >
                      <FontAwesomeIcon
                        icon={faXmark}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* 4 Tombol Filter Kategori */}
                <div
                  role="group"
                  aria-label="Filter kategori produk UMKM"
                  className="flex flex-wrap items-center gap-1.5 sm:gap-2"
                >
                  {(['Semua', ...DAFTAR_KATEGORI_UMKM] as const).map((kat) => {
                    const aktif = kategoriAktif === kat;
                    return (
                      <button
                        key={kat}
                        type="button"
                        onClick={() => setKategoriAktif(kat)}
                        aria-pressed={aktif}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[40px] sm:text-sm ${
                          aktif
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border-subtle bg-surface text-content hover:border-border-strong hover:bg-surface-subtle'
                        }`}
                      >
                        <span>{kat}</span>
                        <span className="opacity-80">
                          ({hitungKategori[kat] ?? 0})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Daftar Kartu Produk: Horizontal Ringkas di HP (< sm), Grid 2/3 Kolom Vertikal di Tablet & Desktop */}
            <section ref={refKatalog} aria-labelledby="judul-katalog-umkm">
              <h2 id="judul-katalog-umkm" className="sr-only">
                Daftar Produk UMKM ({produkTersaring.length})
              </h2>

              {produkTersaring.length === 0 ? (
                <div className="card-surface rounded-md p-8 text-center">
                  <p className="text-base font-bold text-content">
                    Produk tidak ditemukan
                  </p>
                  <p className="mt-1 text-sm text-content-muted">
                    Tidak ada produk yang cocok dengan pencarian &ldquo;
                    {kataKunci}&rdquo; pada kategori {kategoriAktif}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setKataKunci('');
                      setKategoriAktif('Semua');
                    }}
                    className="mt-4 inline-flex min-h-[40px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
                  >
                    Tampilkan semua produk
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {halaman.item.map((produk) => (
                    <article key={produk.id} className="h-full">
                      <button
                        type="button"
                        onClick={() => bukaModalProduk(produk)}
                        aria-haspopup="dialog"
                        aria-label={`Lihat rincian ${produk.nama_produk}`}
                        className="card-interaktif group flex h-full w-full flex-row items-stretch overflow-hidden rounded-md text-left sm:flex-col sm:justify-between"
                      >
                        {/* Foto Produk: Persegi di Kiri saat HP, Lebar 16:10 di Atas saat Tablet/Desktop */}
                        <div className="block w-28 shrink-0 p-2.5 pr-0 sm:w-full sm:p-3 sm:pb-0">
                          <FotoDesa
                            src={produk.foto_url}
                            alt={produk.nama_produk}
                            width={640}
                            height={400}
                            aspectClass="aspect-square sm:aspect-[16/10]"
                            zoomSaatHover={true}
                            className="w-full"
                          />
                        </div>

                        {/* Informasi Produk */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-5">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] font-bold tracking-wider uppercase sm:text-xs">
                              <span className="truncate text-primary-text">
                                {produk.kategori}
                              </span>
                              <span className="shrink-0 font-semibold text-content-muted normal-case tracking-normal">
                                {produk.dusun}
                              </span>
                            </div>

                            <h3 className="font-editorial mt-1 text-base font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:mt-2 sm:text-xl">
                              {produk.nama_produk}
                            </h3>

                            <p className="mt-1.5 text-xs font-bold text-accent-text sm:mt-2 sm:text-sm">
                              {produk.kisaran_harga}
                            </p>

                            <p className="mt-2 hidden line-clamp-2 text-sm leading-relaxed text-content-muted sm:block">
                              {produk.ringkasan}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border-subtle pt-2.5 sm:mt-4 sm:pt-3.5">
                            <p className="min-w-0 truncate text-xs text-content-muted">
                              <FontAwesomeIcon
                                icon={faStore}
                                className="mr-1.5 h-3 w-3 text-primary-text"
                                aria-hidden="true"
                              />
                              <span>{produk.pelaku_usaha}</span>
                            </p>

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
                      </button>
                    </article>
                  ))}
                </div>
              )}

              {produkTersaring.length > 0 && (
                <div className="mt-6">
                  <Pager
                    halaman={halaman.halaman}
                    totalHalaman={halaman.totalHalaman}
                    onUbahHalaman={ubahHalamanKatalog}
                    dari={halaman.dari}
                    sampai={halaman.sampai}
                    total={halaman.total}
                    labelItem="produk UMKM"
                    labelNavigasi="Navigasi halaman katalog UMKM"
                  />
                </div>
              )}
            </section>

            {/* Catatan Pendaftaran UMKM Warga */}
            <section
              aria-label="Informasi pendataan UMKM warga"
              className="card-surface flex flex-col justify-between gap-4 rounded-md p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="max-w-[64ch]">
                <p className="kicker-editorial">Pendataan Usaha Warga</p>
                <p className="mt-1 text-sm leading-relaxed text-content-muted sm:text-base">
                  Memiliki usaha rumahan, produk pertanian, atau kerajinan di
                  Desa Tanjungsari yang ingin ditampilkan di halaman ini?
                  Silakan hubungi pengurus BUMDes atau perangkat pelayanan desa.
                </p>
              </div>

              <Link
                to="/kontak"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
              >
                <span>Hubungi Kantor Desa</span>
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

      {/* Modal Detail Produk UMKM */}
      <ModalDetail
        terbuka={produkDipilih !== null}
        onTutup={tutupModalProduk}
        kicker={
          produkDipilih
            ? `${produkDipilih.kategori} | ${produkDipilih.dusun}`
            : undefined
        }
        judul={produkDipilih?.nama_produk ?? ''}
        subjudul={
          produkDipilih
            ? `Pelaku usaha: ${produkDipilih.pelaku_usaha}`
            : undefined
        }
      >
        {produkDipilih && (
          <div className="space-y-5">
            <FotoDesa
              src={produkDipilih.foto_url}
              alt={produkDipilih.nama_produk}
              width={760}
              height={428}
              aspectClass="aspect-[16/9]"
            />

            {/* Kotak Harga & Lokasi Dusun */}
            <div className="grid grid-cols-1 gap-3 rounded-md border border-border-subtle bg-surface-subtle p-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary-text uppercase">
                  <FontAwesomeIcon
                    icon={faTag}
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  <span>Kisaran Harga</span>
                </p>
                <p className="mt-1 text-sm font-bold text-content sm:text-base">
                  {produkDipilih.kisaran_harga}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary-text uppercase">
                  <FontAwesomeIcon
                    icon={faLocationDot}
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  <span>Lokasi Usaha</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-content">
                  {produkDipilih.dusun}, Desa Tanjungsari
                </p>
              </div>
            </div>

            {/* Deskripsi Lengkap */}
            <div>
              <h3 className="font-sans text-base font-bold text-content">
                Deskripsi Produk
              </h3>
              <p className="mt-1.5 text-sm leading-[1.7] text-content-muted sm:text-base">
                {produkDipilih.deskripsi_lengkap}
              </p>
            </div>

            {/* Keunggulan Produk */}
            {produkDipilih.keunggulan.length > 0 && (
              <div>
                <h3 className="font-sans text-base font-bold text-content">
                  Keunggulan &amp; Keterangan Pesanan
                </h3>
                <ul className="mt-2.5 space-y-2 border-t border-border-subtle pt-3">
                  {produkDipilih.keunggulan.map((butir, indeks) => (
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
            )}

            {/* Tombol Aksi: Hubungi Penjual via WhatsApp & Tautan Sentra Peta */}
            <div className="space-y-3 border-t border-border-subtle pt-4">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                {tautanWaProduk ? (
                  <a
                    href={tautanWaProduk}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2.5 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active sm:text-base"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Hubungi Penjual lewat WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInfoWaPlaceholder(true)}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2.5 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active sm:text-base"
                  >
                    <FontAwesomeIcon
                      icon={faComments}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>Hubungi Penjual lewat WhatsApp</span>
                  </button>
                )}

                {produkDipilih.id_titik_peta && (
                  <Link
                    to={`/peta-desa?titik=${produkDipilih.id_titik_peta}`}
                    onClick={tutupModalProduk}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
                  >
                    <FontAwesomeIcon
                      icon={faMapLocationDot}
                      className="h-4 w-4 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>Titik sentra di Peta</span>
                  </Link>
                )}
              </div>

              {infoWaPlaceholder && !tautanWaProduk && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded border border-status-info-border bg-status-info-bg p-3.5 text-xs leading-relaxed text-status-info-text sm:text-sm"
                >
                  <FontAwesomeIcon
                    icon={faCircleInfo}
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Kontak langsung pelaku usaha masih berupa placeholder{' '}
                    <strong>{produkDipilih.nomor_whatsapp}</strong> dan akan
                    segera diisi setelah pendataan resmi UMKM desa. Untuk
                    informasi pemesanan saat ini, silakan hubungi{' '}
                    <Link
                      to="/kontak"
                      onClick={tutupModalProduk}
                      className="font-bold underline"
                    >
                      Kantor Desa Tanjungsari
                    </Link>
                    .
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </ModalDetail>
    </div>
  );
}
