import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faBuildingColumns,
  faChartColumn,
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faFileLines,
  faLock,
  faMapLocationDot,
  faMoon,
  faMountainSun,
  faNewspaper,
  faRightFromBracket,
  faShieldHalved,
  faSpinner,
  faStore,
  faSun,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import LogoDesa from '../../components/LogoDesa';
import PanelBeritaAdmin from '../../components/admin/PanelBeritaAdmin';
import PanelUmkmAdmin from '../../components/admin/PanelUmkmAdmin';
import PanelWisataAdmin from '../../components/admin/PanelWisataAdmin';
import PanelStatistikAdmin from '../../components/admin/PanelStatistikAdmin';
import PanelPerangkatLembagaAdmin from '../../components/admin/PanelPerangkatLembagaAdmin';
import PanelProfilPetaAdmin from '../../components/admin/PanelProfilPetaAdmin';
import PanelSuratKontakAdmin from '../../components/admin/PanelSuratKontakAdmin';
import {
  keluarAdmin,
  masukAdmin,
  periksaSesiAdmin,
  terjemahkanGalatAdmin,
  type StatusSesiAdmin,
} from '../../lib/admin';
import { apakahSupabaseAktif, getSupabaseClient } from '../../lib/supabase';
import { usePageMeta } from '../../lib/seo';
import { useTheme } from '../../lib/theme';

type KodeMenuAdmin =
  | 'berita'
  | 'umkm'
  | 'wisata'
  | 'statistik'
  | 'perangkat_lembaga'
  | 'profil_peta'
  | 'surat_kontak';

interface ButirMenuAdmin {
  kode: KodeMenuAdmin;
  label: string;
  ringkasan: string;
  ikon: IconDefinition;
}

const DAFTAR_MENU_ADMIN: ButirMenuAdmin[] = [
  {
    kode: 'berita',
    label: 'Berita & Pengumuman',
    ringkasan: 'Kabar warga, draf, & foto kegiatan',
    ikon: faNewspaper,
  },
  {
    kode: 'umkm',
    label: 'UMKM Unggulan',
    ringkasan: 'Katalog produk & kontak pelaku usaha',
    ikon: faStore,
  },
  {
    kode: 'wisata',
    label: 'Wisata Desa',
    ringkasan: 'Agrowisata, alam, & edukasi budaya',
    ikon: faMountainSun,
  },
  {
    kode: 'statistik',
    label: 'Statistik & Grafik',
    ringkasan: 'Rekap penduduk, dusun, & demografi',
    ikon: faChartColumn,
  },
  {
    kode: 'perangkat_lembaga',
    label: 'Perangkat & Lembaga',
    ringkasan: 'Bagan perangkat desa & pengurus lembaga',
    ikon: faBuildingColumns,
  },
  {
    kode: 'profil_peta',
    label: 'Profil & Titik Peta',
    ringkasan: 'Sejarah, visi misi, batas, & pin lokasi',
    ikon: faMapLocationDot,
  },
  {
    kode: 'surat_kontak',
    label: 'Info Kontak & Surat',
    ringkasan: 'Kantor desa, pita contoh, & syarat surat',
    ikon: faFileLines,
  },
];

function BilahAtasAdmin({
  emailAdmin,
  onKeluar,
  sedangKeluar,
}: {
  emailAdmin?: string | null;
  onKeluar?: () => void;
  sedangKeluar?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <LogoDesa />
          <div className="min-w-0">
            <p className="font-editorial truncate text-base font-bold leading-tight text-content sm:text-lg">
              Panel Pengelola Desa
            </p>
            <p className="truncate text-xs text-content-muted">
              {emailAdmin
                ? `Masuk sebagai: ${emailAdmin}`
                : 'Pemerintah Desa Tanjungsari, Kec. Sukaresik'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle sm:text-sm"
          >
            <span>Lihat Website</span>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="h-3 w-3 text-primary-text"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Ubah ke tampilan terang'
                : 'Ubah ke tampilan gelap'
            }
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-border-strong bg-surface text-content transition-colors hover:bg-surface-subtle"
          >
            <FontAwesomeIcon
              icon={theme === 'dark' ? faSun : faMoon}
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
          </button>

          {onKeluar && (
            <button
              type="button"
              onClick={onKeluar}
              disabled={sedangKeluar}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-1.5 text-xs font-semibold text-status-error-text transition-opacity hover:opacity-90 disabled:opacity-50 sm:text-sm"
            >
              <FontAwesomeIcon
                icon={faRightFromBracket}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {sedangKeluar ? 'Keluar...' : 'Keluar'}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default function HalamanAdmin() {
  usePageMeta(
    'Panel Pengelola | Desa Tanjungsari',
    'Ruang kerja resmi perangkat Desa Tanjungsari untuk memperbarui berita, potensi desa, statistik, dan layanan warga.',
  );

  const [memeriksaSesi, setMemeriksaSesi] = useState(true);
  const [sesi, setSesi] = useState<StatusSesiAdmin>({
    status: 'belum_login',
    email: null,
  });

  const [emailInput, setEmailInput] = useState('');
  const [sandiInput, setSandiInput] = useState('');
  const [tampilkanSandi, setTampilkanSandi] = useState(false);
  const [sedangMasuk, setSedangMasuk] = useState(false);
  const [sedangKeluar, setSedangKeluar] = useState(false);
  const [galatLogin, setGalatLogin] = useState<string | null>(null);

  const [menuAktif, setMenuAktif] = useState<KodeMenuAdmin>('berita');

  const segarkanSesi = useCallback(async () => {
    try {
      const hasil = await periksaSesiAdmin();
      setSesi(hasil);
    } catch {
      setSesi({ status: 'belum_login', email: null });
    } finally {
      setMemeriksaSesi(false);
    }
  }, []);

  useEffect(() => {
    void segarkanSesi();

    if (!apakahSupabaseAktif()) {
      return;
    }

    let berhentiLangganan: (() => void) | null = null;
    let dibatalkan = false;

    void getSupabaseClient().then((client) => {
      if (dibatalkan) return;
      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          setSesi({ status: 'belum_login', email: null });
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          void segarkanSesi();
        }
      });
      berhentiLangganan = () => subscription.unsubscribe();
    });

    return () => {
      dibatalkan = true;
      berhentiLangganan?.();
    };
  }, [segarkanSesi]);

  const tanganiSubmitLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!emailInput.trim() || !sandiInput) {
      setGalatLogin('Mohon isi email dan kata sandi akun perangkat desa Anda.');
      return;
    }

    setSedangMasuk(true);
    setGalatLogin(null);
    try {
      const hasil = await masukAdmin(emailInput, sandiInput);
      setSesi(hasil);
      setSandiInput('');
    } catch (err) {
      setGalatLogin(terjemahkanGalatAdmin(err));
    } finally {
      setSedangMasuk(false);
    }
  };

  const tanganiKeluar = async () => {
    setSedangKeluar(true);
    try {
      await keluarAdmin();
      setSesi({ status: 'belum_login', email: null });
      setGalatLogin(null);
    } finally {
      setSedangKeluar(false);
    }
  };

  // 1. State Memeriksa Sesi
  if (memeriksaSesi) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-content">
        <BilahAtasAdmin />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div
            role="status"
            className="flex items-center gap-3 text-sm font-semibold text-content-muted"
          >
            <FontAwesomeIcon
              icon={faSpinner}
              className="h-4 w-4 animate-spin text-primary-text"
              aria-hidden="true"
            />
            <span>Memeriksa sesi autentikasi perangkat desa...</span>
          </div>
        </main>
      </div>
    );
  }

  // 2. State Supabase Belum Aktif
  if (sesi.status === 'supabase_belum_aktif') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-content">
        <BilahAtasAdmin />
        <main className="mx-auto flex max-w-xl flex-1 items-center px-4 py-12">
          <div className="card-surface w-full space-y-4 rounded-md p-6 sm:p-8">
            <p className="kicker-editorial">Konfigurasi Database</p>
            <h1 className="text-2xl font-bold text-content">
              Koneksi Database Belum Diaktifkan
            </h1>
            <p className="text-sm leading-relaxed text-content-muted">
              Panel pengelola membutuhkan variabel{' '}
              <code>VITE_SUPABASE_URL</code> dan{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> pada berkas{' '}
              <code>.env</code> proyek agar dapat menyimpan perubahan secara
              aman.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex min-h-[42px] items-center rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                Kembali ke Website Publik
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 3. State Belum Login
  if (sesi.status === 'belum_login') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-content">
        <BilahAtasAdmin />

        <main
          id="konten-utama"
          className="bg-pola-desa flex flex-1 items-center justify-center px-4 py-10 sm:px-6"
        >
          <div className="card-surface w-full max-w-md rounded-md p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-primary-text">
              <FontAwesomeIcon
                icon={faLock}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <p className="kicker-editorial">Akses Khusus Perangkat Desa</p>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-content sm:text-3xl">
              Masuk ke Panel Desa
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-content-muted">
              Gunakan email dan kata sandi resmi pengelola website Pemerintah
              Desa Tanjungsari.
            </p>

            {galatLogin && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded border border-status-error-border bg-status-error-bg p-3.5 text-xs font-medium leading-relaxed text-status-error-text sm:text-sm"
              >
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{galatLogin}</span>
              </div>
            )}

            <form
              onSubmit={(e) => void tanganiSubmitLogin(e)}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="email-admin"
                  className="block text-sm font-bold text-content"
                >
                  Alamat Email *
                </label>
                <input
                  id="email-admin"
                  type="email"
                  autoComplete="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nama@desatanjungsari.id"
                  className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-base text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="sandi-admin"
                  className="block text-sm font-bold text-content"
                >
                  Kata Sandi *
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="sandi-admin"
                    type={tampilkanSandi ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={sandiInput}
                    onChange={(e) => setSandiInput(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="min-h-[44px] min-w-0 flex-1 rounded border border-border-strong bg-surface px-3.5 py-2 text-base text-content focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setTampilkanSandi((lama) => !lama)}
                    aria-label={
                      tampilkanSandi
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="inline-flex min-h-[44px] w-12 shrink-0 items-center justify-center rounded border border-border-strong bg-surface text-content-muted transition-colors hover:bg-surface-subtle hover:text-content"
                  >
                    <FontAwesomeIcon
                      icon={tampilkanSandi ? faEyeSlash : faEye}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={sedangMasuk}
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                {sedangMasuk ? (
                  <>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Memverifikasi Akun...</span>
                  </>
                ) : (
                  <span>Masuk ke Ruang Kerja</span>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-border-subtle pt-4 text-xs leading-relaxed text-content-muted">
              Hanya akun yang didaftarkan pada daftar admin resmi Pemerintah
              Desa Tanjungsari yang memiliki izin menulis ke database.
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 4. State Terautentikasi Tetapi Bukan Admin Resmi (`public.is_admin() = false`)
  if (sesi.status === 'bukan_admin') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-content">
        <BilahAtasAdmin
          emailAdmin={sesi.email}
          onKeluar={() => void tanganiKeluar()}
          sedangKeluar={sedangKeluar}
        />

        <main className="mx-auto flex max-w-xl flex-1 items-center px-4 py-12">
          <div className="card-surface w-full space-y-4 rounded-md border-l-4 border-l-status-error-text p-6 sm:p-8">
            <div className="flex items-center gap-2 text-status-error-text">
              <FontAwesomeIcon
                icon={faShieldHalved}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <p className="text-xs font-bold tracking-wider uppercase">
                Akses Pengelolaan Ditolak
              </p>
            </div>

            <h1 className="text-2xl font-bold text-content">
              Akun Belum Terdaftar sebagai Admin Desa
            </h1>
            <p className="text-sm leading-relaxed text-content-muted">
              Anda berhasil login sebagai <strong>{sesi.email}</strong>, namun
              akun ini belum didaftarkan di tabel <code>public.admins</code>.
              Demi keamanan data publik, seluruh izin tambah, ubah, dan hapus
              dikunci oleh kebijakan Row Level Security (RLS).
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => void tanganiKeluar()}
                disabled={sedangKeluar}
                className="inline-flex min-h-[42px] items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <FontAwesomeIcon
                  icon={faRightFromBracket}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <span>Keluar &amp; Ganti Akun</span>
              </button>

              <Link
                to="/"
                className="inline-flex min-h-[42px] items-center rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content hover:bg-surface-subtle"
              >
                Kembali ke Website Publik
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 5. State Admin Sah: Ruang Kerja Khusus Perangkat Desa
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-content">
      <BilahAtasAdmin
        emailAdmin={sesi.email}
        onKeluar={() => void tanganiKeluar()}
        sedangKeluar={sedangKeluar}
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:gap-8 lg:px-8 lg:py-8">
        {/* Navigasi Ringkas Mobile (< lg) */}
        <div className="card-surface rounded-md p-3.5 lg:hidden">
          <label
            htmlFor="pilih-menu-admin-mobile"
            className="block text-xs font-bold tracking-wider text-primary-text uppercase"
          >
            Pilih Bagian Konten Website
          </label>
          <select
            id="pilih-menu-admin-mobile"
            value={menuAktif}
            onChange={(e) => setMenuAktif(e.target.value as KodeMenuAdmin)}
            className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-bold text-content focus:border-primary"
          >
            {DAFTAR_MENU_ADMIN.map((m) => (
              <option key={m.kode} value={m.kode}>
                {m.label} ({m.ringkasan})
              </option>
            ))}
          </select>
        </div>

        {/* Bilah Sisi Kiri Desktop (lg:) */}
        <aside
          aria-label="Menu pengelolaan konten desa"
          className="hidden w-68 shrink-0 lg:sticky lg:top-22 lg:block"
        >
          <div className="card-surface rounded-md p-3">
            <p className="px-2.5 pt-1 pb-2 text-xs font-bold tracking-wider text-content-muted uppercase">
              Menu Kelola Konten
            </p>
            <nav className="space-y-1">
              {DAFTAR_MENU_ADMIN.map((butir) => {
                const aktif = menuAktif === butir.kode;
                return (
                  <button
                    key={butir.kode}
                    type="button"
                    onClick={() => setMenuAktif(butir.kode)}
                    className={`flex w-full items-start gap-3 rounded border px-3 py-2.5 text-left transition-colors ${
                      aktif
                        ? 'border-primary bg-surface-subtle text-content'
                        : 'border-transparent text-content hover:bg-surface-subtle'
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={butir.ikon}
                      className={`mt-1 h-4 w-4 shrink-0 ${
                        aktif ? 'text-primary-text' : 'text-content-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm leading-snug ${
                          aktif
                            ? 'font-bold text-primary-text'
                            : 'font-semibold text-content'
                        }`}
                      >
                        {butir.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-content-muted">
                        {butir.ringkasan}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Area Panel Kerja Utama */}
        <main id="konten-utama" className="min-w-0 flex-1 pb-12">
          {menuAktif === 'berita' && <PanelBeritaAdmin />}
          {menuAktif === 'umkm' && <PanelUmkmAdmin />}
          {menuAktif === 'wisata' && <PanelWisataAdmin />}
          {menuAktif === 'statistik' && <PanelStatistikAdmin />}
          {menuAktif === 'perangkat_lembaga' && <PanelPerangkatLembagaAdmin />}
          {menuAktif === 'profil_peta' && <PanelProfilPetaAdmin />}
          {menuAktif === 'surat_kontak' && <PanelSuratKontakAdmin />}
        </main>
      </div>
    </div>
  );
}
