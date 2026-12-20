/**
 * Secara bawaan bernilai `true` selama masa peragaan data contoh.
 * Dapat dimatikan kapan saja lewat environment variable `VITE_SHOW_DUMMY_LABEL=false`
 * saat seluruh data resmi Pemerintah Desa Tanjungsari sudah diverifikasi.
 */
export const SHOW_DUMMY_LABEL =
  import.meta.env.VITE_SHOW_DUMMY_LABEL !== 'false';
