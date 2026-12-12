import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faXmark } from '@fortawesome/free-solid-svg-icons';

interface MenuItem {
  label: string;
  path: string;
}

const MENU_NAVIGASI: MenuItem[] = [
  { label: 'Beranda', path: '/' },
  { label: 'Profil Desa', path: '/profil' },
  { label: 'Berita', path: '/berita' },
  { label: 'Layanan Surat', path: '/layanan-surat' },
  { label: 'Kontak', path: '/kontak' },
];

export default function Header() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const tutupMenu = () => setMenuTerbuka(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-white/95 backdrop-blur-sm shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Identitas Desa */}
        <Link
          to="/"
          onClick={tutupMenu}
          className="flex min-h-[44px] min-w-0 items-center gap-3 rounded-lg py-1 pr-2 transition-opacity hover:opacity-90"
        >
          <div
            aria-label="Placeholder Logo Desa Tanjungsari"
            className="flex h-11 min-w-[56px] shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary-light px-2.5 text-xs font-bold tracking-wider text-primary"
          >
            [LOGO]
          </div>
          <div className="min-w-0">
            <span className="block truncate text-lg font-bold leading-tight text-content sm:text-xl">
              Desa Tanjungsari
            </span>
            <span className="block truncate text-xs font-medium text-content-muted">
              Kec. Sukaresik, Kab. Tasikmalaya
            </span>
          </div>
        </Link>

        {/* Navigasi Desktop */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex lg:items-center lg:gap-1.5">
          {MENU_NAVIGASI.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-content hover:bg-primary-light hover:text-primary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Tombol Menu di HP & Tablet */}
        <button
          type="button"
          onClick={() => setMenuTerbuka((prev) => !prev)}
          aria-expanded={menuTerbuka}
          aria-controls="menu-utama-mobile"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-border-subtle bg-surface-card px-3.5 text-base font-semibold text-content transition-colors hover:bg-primary-light lg:hidden"
        >
          <FontAwesomeIcon
            icon={menuTerbuka ? faXmark : faBars}
            className="h-4 w-4 text-primary"
            aria-hidden="true"
          />
          <span>Menu</span>
        </button>
      </div>

      {/* Daftar Menu di HP & Tablet */}
      {menuTerbuka && (
        <nav
          id="menu-utama-mobile"
          aria-label="Navigasi utama perangkat seluler"
          className="border-t border-border-subtle bg-white px-4 py-3 shadow-md lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            {MENU_NAVIGASI.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  onClick={tutupMenu}
                  className={({ isActive }) =>
                    `flex min-h-[48px] items-center rounded-lg px-4 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-content hover:bg-primary-light hover:text-primary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
