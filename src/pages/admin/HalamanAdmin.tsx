import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faBars,
  faBuildingColumns,
  faChartColumn,
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faFileLines,
  faGaugeHigh,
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
  faXmark,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import LogoDesa from '../../components/LogoDesa';
import PanelRingkasanAdmin, {
  type KodeMenuAdmin,
} from '../../components/admin/PanelRingkasanAdmin';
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

interface ButirMenuAdmin {
  kode: KodeMenuAdmin;
  label: string;
  ringkasan: string;
  ikon: IconDefinition;
}

const DAFTAR_MENU_ADMIN: ButirMenuAdmin[] = [
  {
    kode: 'ringkasan',
    label: 'Ringkasan Dashboard',
    ringkasan: 'Ikhtisar statistik seluruh konten',
    ikon: faGaugeHigh,
  },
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
    ringkasan: 'Bagan perangkat, cetak, & logo lembaga',
    ikon: faBuildingColumns,
  },
  {
    kode: 'profil_peta',
    label: 'Profil & Titik Peta',
    ringkasan: 'Sejarah, visi misi, batas, & pin peta',
    ikon: faMapLocationDot,
  },
  {
    kode: 'surat_kontak',
    label: 'Info Kontak & Surat',
    ringkasan: 'Kantor desa, pita contoh, & syarat surat',
    ikon: faFileLines,
  },
];

function BilahAtasMasukAdmin({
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#112319] text-[#F1F5F2]">
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <LogoDesa variant="footer" />
          <div className="min-w-0">
            <p className="font-editorial truncate text-base font-bold leading-tight text-white sm:text-lg">
              Panel Pengelola Desa
            </p>
            <p className="truncate text-xs text-[#C2D0C7]">
              {emailAdmin
                ? `Masuk sebagai: ${emailAdmin}`
                : 'Pemerintah Desa Tanjungsari, Kec. Sukaresik'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/18 sm:text-sm"
          >
            <span>Lihat Website</span>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="h-3 w-3 text-[#86EFAC]"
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
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/18"
          >
            <FontAwesomeIcon
              icon={theme === 'dark' ? faSun : faMoon}
              className="h-4 w-4 text-[#86EFAC]"
              aria-hidden="true"
            />
          </button>

          {onKeluar && (
            <button
              type="button"
              onClick={onKeluar}
              disabled={sedangKeluar}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-red-400/40 bg-red-950/60 px-3 py-1.5 text-xs font-semibold text-red-200 transition-colors hover:bg-red-900/70 disabled:opacity-50 sm:text-sm"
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
    { noIndex: true },
  );

  const { theme, toggleTheme } = useTheme();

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

  const [menuAktif, setMenuAktif] = useState<KodeMenuAdmin>('ringkasan');
  const [laciMobileTerbuka, setLaciMobileTerbuka] = useState(false);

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

  const pilihMenu = (kode: KodeMenuAdmin) => {
    setMenuAktif(kode);
    setLaciMobileTerbuka(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        <BilahAtasMasukAdmin />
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
        <BilahAtasMasukAdmin />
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
        <BilahAtasMasukAdmin />

        <main
          id="konten-utama"
          className="bg-pattern-topo flex flex-1 items-center justify-center px-4 py-10 sm:px-6"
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

  // 4. State Terautentikasi Tetapi Bukan Admin Resmi
  if (sesi.status === 'bukan_admin') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-content">
        <BilahAtasMasukAdmin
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

  const infoMenuAktif =
    DAFTAR_MENU_ADMIN.find((m) => m.kode === menuAktif) ??
    DAFTAR_MENU_ADMIN[0];

  const isiSidebarGelap = (
    <div className="flex h-full select-none flex-col bg-[#112319] text-[#F1F5F2]">
      {/* Kepala Sidebar Menyatu dengan Logo & Judul */}
      <div className="flex items-center justify-between gap-3 border-b border-white/12 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <LogoDesa variant="footer" />
          <div className="min-w-0">
            <p className="font-editorial truncate text-base font-bold leading-tight text-white">
              Desa Tanjungsari
            </p>
            <p className="truncate text-[11px] font-medium tracking-wide text-[#A9BAB0]">
              Panel Pengelola Resmi
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLaciMobileTerbuka(false)}
          aria-label="Tutup menu navigasi"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/20 text-[#C2D0C7] hover:bg-white/10 hover:text-white lg:hidden"
        >
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Daftar Menu Navigasi */}
      <nav
        aria-label="Menu pengelolaan konten desa"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-2.5 pb-2 text-[11px] font-bold tracking-widest text-[#8BA394] uppercase">
          Menu Pengelolaan
        </p>

        {DAFTAR_MENU_ADMIN.map((butir) => {
          const aktif = menuAktif === butir.kode;
          return (
            <button
              key={butir.kode}
              type="button"
              onClick={() => pilihMenu(butir.kode)}
              className={`flex w-full items-start gap-3 rounded border-l-[3px] px-3 py-2.5 text-left transition-colors ${
                aktif
                  ? 'border-l-[#7AD1A3] bg-white/12 text-white'
                  : 'border-l-transparent text-[#C2D0C7] hover:bg-white/6 hover:text-white'
              }`}
            >
              <FontAwesomeIcon
                icon={butir.ikon}
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  aktif ? 'text-[#7AD1A3]' : 'text-[#8BA394]'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p
                  className={`text-sm leading-snug ${
                    aktif ? 'font-bold text-white' : 'font-medium'
                  }`}
                >
                  {butir.label}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#9FB3A7]">
                  {butir.ringkasan}
                </p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Kaki Sidebar: Akun Admin & Keluar */}
      <div className="border-t border-white/12 p-4">
        <p className="text-[11px] font-semibold tracking-wider text-[#8BA394] uppercase">
          Akun Aktif
        </p>
        <p className="mt-0.5 truncate text-xs font-semibold text-white">
          {sesi.email}
        </p>

        <button
          type="button"
          onClick={() => void tanganiKeluar()}
          disabled={sedangKeluar}
          className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded border border-white/20 bg-white/8 px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-red-400/50 hover:bg-red-950/60 hover:text-red-100 disabled:opacity-50"
        >
          <FontAwesomeIcon
            icon={faRightFromBracket}
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />
          <span>{sedangKeluar ? 'Keluar...' : 'Keluar dari Panel'}</span>
        </button>
      </div>
    </div>
  );

  // 5. State Admin Sah: Tata Letak Full-Bleed dengan Sidebar Kiri Gelap Mentok Kiri
  return (
    <div className="flex min-h-screen w-full bg-canvas text-content">
      {/* Sidebar Desktop Mentok Kiri (lg:) */}
      <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-[#112319] lg:sticky lg:top-0 lg:block lg:h-screen">
        {isiSidebarGelap}
      </aside>

      {/* Laci Sidebar Mobile (< lg) */}
      {laciMobileTerbuka && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setLaciMobileTerbuka(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {isiSidebarGelap}
          </aside>
        </div>
      )}

      {/* Kolom Kanan: Bilah Atas Ramping + Area Kerja */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 select-none border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
          <div className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setLaciMobileTerbuka(true)}
                aria-label="Buka menu pengelolaan"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border-strong bg-surface text-content hover:bg-surface-subtle lg:hidden"
              >
                <FontAwesomeIcon
                  icon={faBars}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-content sm:text-base">
                  {infoMenuAktif.label}
                </p>
                <p className="hidden truncate text-xs text-content-muted sm:block">
                  {infoMenuAktif.ringkasan}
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
            </div>
          </div>
        </header>

        <main
          id="konten-utama"
          className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {menuAktif === 'ringkasan' && (
            <PanelRingkasanAdmin onBukaMenu={pilihMenu} />
          )}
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
