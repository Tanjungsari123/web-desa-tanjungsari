import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBars,
  faChevronDown,
  faMoon,
  faSun,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../lib/theme';
import LogoDesa from './LogoDesa';

interface SubMenuItem {
  label: string;
  deskripsi: string;
  path: string;
}

interface NavGroupItem {
  label: string;
  path?: string;
  children?: SubMenuItem[];
}

const STRUKTUR_MENU: NavGroupItem[] = [
  { label: 'Beranda', path: '/' },
  {
    label: 'Profil Desa',
    children: [
      {
        label: 'Sejarah & Visi Misi',
        deskripsi: 'Asal-usul dan arah pembangunan desa',
        path: '/profil',
      },
      {
        label: 'Struktur Perangkat Desa',
        deskripsi: 'Bagan pemerintahan Desa Tanjungsari',
        path: '/perangkat-desa',
      },
      {
        label: 'Lembaga Masyarakat',
        deskripsi: 'BPD, LPM, PKK, Karang Taruna, & BUMDes',
        path: '/lembaga',
      },
      {
        label: 'Peta Wilayah Desa',
        deskripsi: 'Batas wilayah administratif & titik penting',
        path: '/peta-desa',
      },
    ],
  },
  {
    label: 'Potensi Desa',
    children: [
      {
        label: 'UMKM Unggulan',
        deskripsi: 'Produk olahan, pertanian, & kerajinan warga',
        path: '/umkm',
      },
      {
        label: 'Wisata Desa',
        deskripsi: 'Daya tarik alam, agrowisata, & budaya lokal',
        path: '/wisata',
      },
    ],
  },
  {
    label: 'Informasi',
    children: [
      {
        label: 'Berita & Pengumuman',
        deskripsi: 'Kabar kegiatan warga dan informasi resmi',
        path: '/berita',
      },
      {
        label: 'Statistik & Infografis',
        deskripsi: 'Data kependudukan dan grafik demografi desa',
        path: '/statistik',
      },
    ],
  },
  { label: 'Layanan Surat', path: '/layanan-surat' },
  { label: 'Kontak', path: '/kontak' },
];

function apakahSubMenuAktif(subPath: string, pathname: string): boolean {
  return (
    pathname === subPath ||
    (subPath !== '/' && pathname.startsWith(`${subPath}/`))
  );
}

function apakahGrupAktif(
  children: SubMenuItem[],
  pathname: string,
): boolean {
  return children.some((sub) => apakahSubMenuAktif(sub.path, pathname));
}

export default function Header() {
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false);
  const [dropdownDesktop, setDropdownDesktop] = useState<string | null>(null);
  const [akordeonMobile, setAkordeonMobile] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setDropdownDesktop(null);
    setMenuMobileTerbuka(false);
  }, [pathname]);

  useEffect(() => {
    const tanganiKlikLuar = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setDropdownDesktop(null);
      }
    };

    const tanganiTombolKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownDesktop(null);
        setMenuMobileTerbuka(false);
      }
    };

    document.addEventListener('mousedown', tanganiKlikLuar);
    document.addEventListener('keydown', tanganiTombolKeyboard);
    return () => {
      document.removeEventListener('mousedown', tanganiKlikLuar);
      document.removeEventListener('keydown', tanganiTombolKeyboard);
    };
  }, []);

  const labelTemaBerikutnya =
    theme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap';

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Identitas Desa */}
        <Link
          to="/"
          className="flex min-h-[44px] min-w-0 items-center gap-3 rounded py-1 pr-2 transition-opacity hover:opacity-90"
        >
          <LogoDesa />
          <div className="min-w-0">
            <span className="font-editorial block truncate text-lg font-bold leading-tight text-content">
              Desa Tanjungsari
            </span>
            <span className="block truncate text-xs font-medium text-content-muted">
              Kec. Sukaresik, Kab. Tasikmalaya
            </span>
          </div>
        </Link>

        {/* Navigasi Desktop + Dropdown */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex lg:items-center lg:gap-0.5 xl:gap-1"
        >
          {STRUKTUR_MENU.map((item) => {
            if (!item.children) {
              return (
                <NavLink
                  key={item.path}
                  to={item.path!}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `relative inline-flex min-h-[44px] items-center rounded px-2.5 text-[15px] font-semibold transition-colors xl:px-3 ${
                      isActive
                        ? 'text-primary-text after:absolute after:inset-x-2.5 after:bottom-1 after:h-[2px] after:bg-primary'
                        : 'text-content-muted hover:bg-surface-subtle hover:text-content'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            }

            const terbuka = dropdownDesktop === item.label;
            const grupAktif = apakahGrupAktif(item.children, pathname);

            return (
              <div key={item.label} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setDropdownDesktop((prev) =>
                      prev === item.label ? null : item.label,
                    )
                  }
                  aria-expanded={terbuka}
                  aria-haspopup="true"
                  className={`relative inline-flex min-h-[44px] items-center gap-1.5 rounded px-2.5 text-[15px] font-semibold transition-colors xl:px-3 ${
                    grupAktif
                      ? 'text-primary-text after:absolute after:inset-x-2.5 after:bottom-1 after:h-[2px] after:bg-primary'
                      : terbuka
                        ? 'bg-surface-subtle text-content'
                        : 'text-content-muted hover:bg-surface-subtle hover:text-content'
                  }`}
                >
                  <span>{item.label}</span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`h-3 w-3 transition-transform duration-150 ${
                      terbuka ? 'rotate-180 text-primary-text' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {terbuka && (
                  <div
                    role="menu"
                    aria-label={`Submenu ${item.label}`}
                    className="card-elevated absolute top-full left-0 z-50 mt-1.5 w-72 divide-y divide-border-subtle/70 rounded-md p-1.5"
                  >
                    {item.children.map((sub) => {
                      const aktif = apakahSubMenuAktif(sub.path, pathname);

                      return (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          role="menuitem"
                          aria-current={aktif ? 'page' : undefined}
                          onClick={() => setDropdownDesktop(null)}
                          className="group block rounded px-3 py-2.5 transition-colors hover:bg-surface-subtle"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-2 text-sm font-bold leading-snug transition-colors ${
                                aktif
                                  ? 'text-primary-text'
                                  : 'text-content group-hover:text-primary-text'
                              }`}
                            >
                              {aktif && (
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                                />
                              )}
                              <span>{sub.label}</span>
                            </span>

                            {aktif && (
                              <FontAwesomeIcon
                                icon={faArrowRight}
                                className="h-3 w-3 shrink-0 text-primary-text"
                                aria-hidden="true"
                              />
                            )}
                          </span>

                          <span
                            className={`mt-0.5 block text-xs text-content-muted ${
                              aktif ? 'pl-3.5' : ''
                            }`}
                          >
                            {sub.deskripsi}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Kontrol Kanan: Toggle Tema + Tombol Menu Mobile */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={labelTemaBerikutnya}
            title={labelTemaBerikutnya}
            className="inline-flex min-h-[44px] items-center gap-2 rounded border border-border-strong bg-surface px-3 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={theme === 'dark' ? faSun : faMoon}
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              {theme === 'dark' ? 'Terang' : 'Gelap'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuMobileTerbuka((prev) => !prev)}
            aria-expanded={menuMobileTerbuka}
            aria-controls="menu-utama-mobile"
            className="inline-flex min-h-[44px] items-center gap-2 rounded border border-border-strong bg-surface px-3 text-base font-semibold text-content transition-colors hover:bg-surface-subtle active:bg-surface-muted lg:hidden"
          >
            <FontAwesomeIcon
              icon={menuMobileTerbuka ? faXmark : faBars}
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Panel Menu HP & Tablet */}
      {menuMobileTerbuka && (
        <nav
          id="menu-utama-mobile"
          aria-label="Navigasi utama perangkat seluler"
          className="border-t border-border-subtle bg-surface px-4 py-2.5 shadow-md lg:hidden"
        >
          <ul className="divide-y divide-border-subtle">
            {STRUKTUR_MENU.map((item) => {
              if (!item.children) {
                return (
                  <li key={item.path} className="py-0.5">
                    <NavLink
                      to={item.path!}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `flex min-h-[44px] items-center justify-between rounded px-2.5 text-[15px] font-semibold transition-colors hover:bg-surface-subtle ${
                          isActive ? 'text-primary-text' : 'text-content'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="inline-flex items-center gap-2">
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                              />
                            )}
                            <span>{item.label}</span>
                          </span>
                          {isActive && (
                            <FontAwesomeIcon
                              icon={faArrowRight}
                              className="h-3 w-3 text-primary-text"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              }

              const grupAktif = apakahGrupAktif(item.children, pathname);
              const terbuka =
                akordeonMobile === item.label ||
                (akordeonMobile === null && grupAktif);

              return (
                <li key={item.label} className="py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setAkordeonMobile(terbuka ? '' : item.label)
                    }
                    aria-expanded={terbuka}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded px-2.5 text-left text-[15px] font-semibold transition-colors hover:bg-surface-subtle ${
                      grupAktif ? 'text-primary-text' : 'text-content'
                    }`}
                  >
                    <span>{item.label}</span>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className={`h-3.5 w-3.5 text-content-muted transition-transform duration-150 ${
                        terbuka ? 'rotate-180 text-primary-text' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {terbuka && (
                    <ul className="mt-0.5 mb-2 ml-3 space-y-0.5 border-l-2 border-border-subtle pl-3">
                      {item.children.map((sub) => {
                        const aktif = apakahSubMenuAktif(sub.path, pathname);

                        return (
                          <li key={sub.path}>
                            <Link
                              to={sub.path}
                              aria-current={aktif ? 'page' : undefined}
                              className="block min-h-[44px] rounded px-2.5 py-1.5 transition-colors hover:bg-surface-subtle"
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-2 text-sm font-semibold ${
                                    aktif ? 'text-primary-text' : 'text-content'
                                  }`}
                                >
                                  {aktif && (
                                    <span
                                      aria-hidden="true"
                                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                                    />
                                  )}
                                  <span>{sub.label}</span>
                                </span>

                                {aktif && (
                                  <FontAwesomeIcon
                                    icon={faArrowRight}
                                    className="h-3 w-3 shrink-0 text-primary-text"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span
                                className={`block text-xs text-content-muted ${
                                  aktif ? 'pl-3.5' : ''
                                }`}
                              >
                                {sub.deskripsi}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
