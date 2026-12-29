import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBuildingColumns,
  faChartColumn,
  faFileLines,
  faMapLocationDot,
  faMountainSun,
  faNewspaper,
  faStore,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { formatTanggalIndonesia } from '../../lib/berita';
import { terjemahkanGalatAdmin } from '../../lib/admin';
import { getSupabaseClient } from '../../lib/supabase';
import {
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';

export type KodeMenuAdmin =
  | 'ringkasan'
  | 'berita'
  | 'umkm'
  | 'wisata'
  | 'statistik'
  | 'perangkat_lembaga'
  | 'profil_peta'
  | 'surat_kontak';

interface RingkasanDataAdmin {
  beritaTotal: number;
  beritaTerbit: number;
  beritaDraf: number;
  beritaTerbaru: Array<{
    id: number;
    judul: string;
    terbit: boolean;
    dibuat_pada: string;
  }>;
  umkmTotal: number;
  umkmAktif: number;
  wisataTotal: number;
  penduduk: number;
  kk: number;
  dusun: number;
  perangkatTotal: number;
  lembagaTotal: number;
  adaFotoStrukturCetak: boolean;
  titikPetaTotal: number;
  layananSuratTotal: number;
  alamatKantor: string;
  nomorWa: string;
  terakhirDiperbarui: string;
  pitaContohAktif: boolean;
}

interface PanelRingkasanAdminProps {
  onBukaMenu: (menu: KodeMenuAdmin) => void;
}

interface KartuMetrikProps {
  judul: string;
  angkaUtama: string;
  satuanUtama: string;
  rincian: string;
  ikon: IconDefinition;
  labelAksi: string;
  onKlik: () => void;
}

function KartuMetrikRingkasan({
  judul,
  angkaUtama,
  satuanUtama,
  rincian,
  ikon,
  labelAksi,
  onKlik,
}: KartuMetrikProps) {
  return (
    <button
      type="button"
      onClick={onKlik}
      aria-label={labelAksi}
      className="card-interaktif group flex h-full w-full flex-col justify-between rounded-md p-5 text-left"
    >
      <div className="w-full">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold tracking-wider text-content-muted uppercase transition-colors group-hover:text-primary-text">
            {judul}
          </p>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors group-hover:border-primary group-hover:bg-primary-soft">
            <FontAwesomeIcon
              icon={ikon}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="font-editorial text-3xl font-bold text-content">
            {angkaUtama}
          </span>
          <span className="text-xs font-semibold text-primary-text">
            {satuanUtama}
          </span>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-between gap-3 border-t border-border-subtle pt-3">
        <p className="min-w-0 text-xs leading-relaxed text-content-muted">
          {rincian}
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
    </button>
  );
}

export default function PanelRingkasanAdmin({
  onBukaMenu,
}: PanelRingkasanAdminProps) {
  const [data, setData] = useState<RingkasanDataAdmin | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatRingkasan = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const [
        resBerita,
        resUmkm,
        resWisata,
        resStat,
        resPerangkat,
        resLembaga,
        resTitik,
        resSurat,
        resInfo,
      ] = await Promise.all([
        client
          .from('berita')
          .select('id, judul, terbit, dibuat_pada')
          .order('dibuat_pada', { ascending: false }),
        client.from('umkm').select('id, aktif'),
        client.from('wisata_desa').select('id, aktif'),
        client
          .from('statistik_desa')
          .select('jumlah_penduduk, jumlah_kk, jumlah_dusun')
          .eq('id', 1)
          .maybeSingle(),
        client.from('perangkat_desa').select('id'),
        client.from('lembaga_desa').select('id'),
        client.from('titik_peta').select('id'),
        client.from('layanan_surat').select('id'),
        client.from('info_desa').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (resBerita.error) throw resBerita.error;

      const beritaList = resBerita.data ?? [];
      const beritaTerbit = beritaList.filter((b) => Boolean(b.terbit)).length;
      const umkmList = resUmkm.data ?? [];
      const umkmAktif = umkmList.filter((u) => Boolean(u.aktif)).length;
      const infoRow = (resInfo.data ?? {}) as Record<string, unknown>;

      setData({
        beritaTotal: beritaList.length,
        beritaTerbit,
        beritaDraf: beritaList.length - beritaTerbit,
        beritaTerbaru: beritaList.slice(0, 5).map((b) => ({
          id: Number(b.id),
          judul: String(b.judul ?? ''),
          terbit: Boolean(b.terbit),
          dibuat_pada: String(b.dibuat_pada ?? ''),
        })),
        umkmTotal: umkmList.length,
        umkmAktif,
        wisataTotal: (resWisata.data ?? []).length,
        penduduk: Number(resStat.data?.jumlah_penduduk ?? 0),
        kk: Number(resStat.data?.jumlah_kk ?? 0),
        dusun: Number(resStat.data?.jumlah_dusun ?? 0),
        perangkatTotal: (resPerangkat.data ?? []).length,
        lembagaTotal: (resLembaga.data ?? []).length,
        adaFotoStrukturCetak: Boolean(infoRow.foto_bagan_struktur_url),
        titikPetaTotal: (resTitik.data ?? []).length,
        layananSuratTotal: (resSurat.data ?? []).length,
        alamatKantor: String(infoRow.alamat_kantor ?? '-'),
        nomorWa: String(infoRow.nomor_whatsapp ?? '-'),
        terakhirDiperbarui: String(infoRow.terakhir_diperbarui ?? '-'),
        pitaContohAktif: Boolean(infoRow.tampilkan_pita_contoh),
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatRingkasan();
  }, [muatRingkasan]);

  return (
    <div className="space-y-6">
      <div>
        <p className="kicker-editorial">Ikhtisar Portal Desa</p>
        <h2 className="mt-1 text-2xl font-bold text-content">
          Ringkasan Statistik Konten Website
        </h2>
        <p className="mt-0.5 text-sm text-content-muted">
          Pantau kelengkapan seluruh bagian informasi publik Desa Tanjungsari
          dan pilih menu yang ingin diperbarui.
        </p>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat || !data ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat ringkasan statistik seluruh bagian website...
        </div>
      ) : (
        <>
          {/* Grid 6 Kartu Rangkuman Modul */}
          <section
            aria-label="Rangkuman jumlah data per bagian"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <KartuMetrikRingkasan
              judul="Berita & Pengumuman"
              angkaUtama={String(data.beritaTerbit)}
              satuanUtama="Terbit"
              rincian={`${data.beritaTotal} total artikel (${data.beritaDraf} disimpan sebagai draf)`}
              ikon={faNewspaper}
              labelAksi="Kelola Berita & Pengumuman"
              onKlik={() => onBukaMenu('berita')}
            />

            <KartuMetrikRingkasan
              judul="Katalog UMKM Warga"
              angkaUtama={String(data.umkmAktif)}
              satuanUtama="Produk Aktif"
              rincian={`${data.umkmTotal} total produk kuliner, kerajinan, & pertanian terdaftar`}
              ikon={faStore}
              labelAksi="Kelola UMKM Unggulan"
              onKlik={() => onBukaMenu('umkm')}
            />

            <KartuMetrikRingkasan
              judul="Potensi Wisata Desa"
              angkaUtama={String(data.wisataTotal)}
              satuanUtama="Destinasi"
              rincian="Agrowisata, wisata alam, serta edukasi budaya Desa Tanjungsari"
              ikon={faMountainSun}
              labelAksi="Kelola Wisata Desa"
              onKlik={() => onBukaMenu('wisata')}
            />

            <KartuMetrikRingkasan
              judul="Statistik Kependudukan"
              angkaUtama={data.penduduk.toLocaleString('id-ID')}
              satuanUtama="Jiwa"
              rincian={`${data.kk.toLocaleString('id-ID')} Kepala Keluarga tersebar di ${data.dusun} Dusun`}
              ikon={faChartColumn}
              labelAksi="Perbarui Data Statistik"
              onKlik={() => onBukaMenu('statistik')}
            />

            <KartuMetrikRingkasan
              judul="Perangkat & Lembaga"
              angkaUtama={String(data.perangkatTotal)}
              satuanUtama="Pejabat"
              rincian={`${data.lembagaTotal} Lembaga Masyarakat • Foto Struktur Cetak: ${data.adaFotoStrukturCetak ? 'Tersedia' : 'Belum diunggah'}`}
              ikon={faBuildingColumns}
              labelAksi="Kelola Perangkat & Lembaga"
              onKlik={() => onBukaMenu('perangkat_lembaga')}
            />

            <KartuMetrikRingkasan
              judul="Peta & Layanan Surat"
              angkaUtama={String(data.titikPetaTotal)}
              satuanUtama="Titik Peta"
              rincian={`${data.layananSuratTotal} panduan persyaratan layanan surat warga`}
              ikon={faMapLocationDot}
              labelAksi="Kelola Titik Peta & Profil"
              onKlik={() => onBukaMenu('profil_peta')}
            />
          </section>

          {/* Baris Bawah: Berita Terbaru & Status Kantor Desa */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* 5 Berita Terakhir */}
            <section className="card-surface rounded-md p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
                <div>
                  <h3 className="font-sans text-base font-bold text-content">
                    Berita &amp; Pengumuman Terakhir
                  </h3>
                  <p className="text-xs text-content-muted">
                    5 artikel terbaru termasuk draf internal
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onBukaMenu('berita')}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
                >
                  <span>Buka Menu Berita</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-3 w-3 text-primary-text"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {data.beritaTerbaru.length === 0 ? (
                <p className="py-6 text-center text-sm text-content-muted">
                  Belum ada berita yang ditulis.
                </p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {data.beritaTerbaru.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-content">
                          {item.judul}
                        </p>
                        <p className="mt-0.5 text-xs text-content-muted">
                          {formatTanggalIndonesia(item.dibuat_pada)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-bold uppercase ${
                          item.terbit
                            ? 'border-status-success-border bg-status-success-bg text-status-success-text'
                            : 'border-status-warning-border bg-status-warning-bg text-status-warning-text'
                        }`}
                      >
                        {item.terbit ? 'Terbit' : 'Draf'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Status Kontak & Layanan */}
            <section className="card-surface flex flex-col justify-between rounded-md p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3.5">
                  <div>
                    <h3 className="font-sans text-base font-bold text-content">
                      Info Kontak &amp; Layanan Surat
                    </h3>
                    <p className="text-xs text-content-muted">
                      Ringkasan pengaturan kantor desa aktif
                    </p>
                  </div>
                  <FontAwesomeIcon
                    icon={faFileLines}
                    className="h-4 w-4 text-primary-text"
                    aria-hidden="true"
                  />
                </div>

                <dl className="mt-4 space-y-3 text-xs sm:text-sm">
                  <div>
                    <dt className="font-bold text-content">
                      Alamat Kantor Desa
                    </dt>
                    <dd className="mt-0.5 text-content-muted">
                      {data.alamatKantor}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-bold text-content">
                      WhatsApp Pelayanan
                    </dt>
                    <dd className="mt-0.5 text-content-muted">
                      {data.nomorWa}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                    <dt className="font-bold text-content">
                      Label Terakhir Diperbarui
                    </dt>
                    <dd className="text-content-muted">
                      {data.terakhirDiperbarui}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-bold text-content">
                      Pita Mode Data Contoh
                    </dt>
                    <dd className="font-semibold text-primary-text">
                      {data.pitaContohAktif ? 'Ditampilkan' : 'Disembunyikan'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => onBukaMenu('surat_kontak')}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
                >
                  <span>Edit Info Kontak &amp; Syarat Surat</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
