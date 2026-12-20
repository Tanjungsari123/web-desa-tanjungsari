import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import BarProgresRute from './BarProgresRute';
import DummyNoticeBar from './DummyNoticeBar';
import Header from './Header';
import Footer from './Footer';

function IndikatorMuatHalaman() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden bg-primary/15"
      >
        <div className="bar-memuat-chunk h-full w-2/5 bg-primary" />
      </div>

      <div
        role="status"
        aria-live="polite"
        className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-4 py-20 text-sm font-semibold text-content-muted sm:px-6 lg:px-8"
      >
        <FontAwesomeIcon
          icon={faSpinner}
          className="h-4 w-4 animate-spin text-primary-text"
          aria-hidden="true"
        />
        <span>Memuat halaman...</span>
      </div>
    </>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const elemen = document.getElementById(targetId);
      if (elemen) {
        elemen.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-content">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      <BarProgresRute />
      <DummyNoticeBar />
      <Header />

      <main
        id="konten-utama"
        tabIndex={-1}
        className="min-h-[100svh] flex-1 outline-none"
      >
        <Suspense fallback={<IndikatorMuatHalaman />}>
          <div key={pathname} className="transisi-halaman">
            <Outlet />
          </div>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
