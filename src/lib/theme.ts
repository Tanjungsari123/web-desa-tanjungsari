import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'desa-tanjungsari-theme';
const listeners = new Set<() => void>();

function bacaTemaSaatIni(): ThemeMode {
  if (typeof document === 'undefined') {
    return 'light';
  }

  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'dark' ? 'dark' : 'light';
}

function terapkanTema(temaBaru: ThemeMode) {
  document.documentElement.setAttribute('data-theme', temaBaru);
  try {
    localStorage.setItem(STORAGE_KEY, temaBaru);
  } catch {
    // Abaikan bila penyimpanan browser dibatasi
  }
  listeners.forEach((fn) => fn());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, bacaTemaSaatIni, () => 'light');

  const toggleTheme = () => {
    terapkanTema(theme === 'dark' ? 'light' : 'dark');
  };

  return { theme, toggleTheme };
}
