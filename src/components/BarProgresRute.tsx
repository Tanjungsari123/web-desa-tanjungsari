import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

type StatusBar = 'diam' | 'memuat' | 'selesai';

/**
 * Indikator animasi load di puncak layar saat berpindah antar-halaman:
 * - Langsung mulai bergerak begitu tautan internal diklik (termasuk saat mengunduh chunk halaman baru)
 * - Meluncur penuh ke 100% lalu memudar halus begitu halaman tujuan selesai dimuat
 */
export default function BarProgresRute() {
  const { pathname } = useLocation();
  const pathAktifRef = useRef(pathname);
  const [status, setStatus] = useState<StatusBar>('diam');
  const [idSiklus, setIdSiklus] = useState(0);

  // Mulai animasi segera saat pengguna mengeklik tautan menuju halaman lain
  useEffect(() => {
    const tanganiKlikNavigasi = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const tautan = target?.closest('a');
      if (!tautan) {
        return;
      }

      const href = tautan.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        tautan.target === '_blank' ||
        tautan.hasAttribute('download')
      ) {
        return;
      }

      try {
        const urlTujuan = new URL(tautan.href, window.location.origin);
        if (
          urlTujuan.origin === window.location.origin &&
          urlTujuan.pathname !== pathAktifRef.current
        ) {
          setIdSiklus((prev) => prev + 1);
          setStatus('memuat');
        }
      } catch {
        // Abaikan tautan dengan format URL non-standar
      }
    };

    document.addEventListener('click', tanganiKlikNavigasi, true);
    return () => {
      document.removeEventListener('click', tanganiKlikNavigasi, true);
    };
  }, []);

  // Tuntaskan animasi bar ketika rute baru selesai dirender (termasuk tombol Back/Forward)
  useEffect(() => {
    if (pathAktifRef.current === pathname) {
      return;
    }

    pathAktifRef.current = pathname;
    setIdSiklus((prev) => prev + 1);
    setStatus('selesai');

    const timerSelesai = window.setTimeout(() => {
      setStatus('diam');
    }, 460);

    return () => {
      window.clearTimeout(timerSelesai);
    };
  }, [pathname]);

  if (status === 'diam') {
    return null;
  }

  return (
    <div
      role="progressbar"
      aria-label="Memuat perpindahan halaman"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden bg-primary/15"
    >
      <div
        key={`${status}-${idSiklus}`}
        className={`h-full w-full bg-primary shadow-[0_0_8px_var(--primary)] ${
          status === 'memuat'
            ? 'bar-progres-mulai'
            : 'bar-progres-rute'
        }`}
      />
    </div>
  );
}
