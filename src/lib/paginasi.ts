import { useEffect, useState } from 'react';

export function useUkuranHalaman(): number {
  const bacaUkuran = () => {
    if (typeof window === 'undefined') return 12;
    if (window.matchMedia('(max-width: 639px)').matches) return 6;
    if (window.matchMedia('(max-width: 1023px)').matches) return 8;
    return 12;
  };

  const [ukuran, setUkuran] = useState(bacaUkuran);

  useEffect(() => {
    const perbarui = () => setUkuran(bacaUkuran());
    window.addEventListener('resize', perbarui);
    return () => window.removeEventListener('resize', perbarui);
  }, []);

  return ukuran;
}

export function usePaginasi<T>(daftar: T[], kunciReset = '') {
  const ukuran = useUkuranHalaman();
  const [halaman, setHalaman] = useState(1);

  useEffect(() => {
    setHalaman(1);
  }, [kunciReset]);

  const totalHalaman = Math.max(1, Math.ceil(daftar.length / ukuran));
  const halamanAman = Math.min(halaman, totalHalaman);

  useEffect(() => {
    if (halaman !== halamanAman) {
      setHalaman(halamanAman);
    }
  }, [halaman, halamanAman]);

  const mulai = (halamanAman - 1) * ukuran;
  const sampai = Math.min(mulai + ukuran, daftar.length);

  return {
    halaman: halamanAman,
    totalHalaman,
    setHalaman,
    item: daftar.slice(mulai, sampai),
    dari: daftar.length === 0 ? 0 : mulai + 1,
    sampai,
    total: daftar.length,
  };
}
