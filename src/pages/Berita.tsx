import { useEffect } from 'react';

export default function Berita() {
  useEffect(() => {
    document.title = 'Berita — Desa Tanjungsari';
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-subtle bg-white p-8 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
          Kabar &amp; Pengumuman
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
          Berita
        </h1>
        <p className="mt-4 max-w-2xl text-base text-content-muted">
          Halaman Berita dan Pengumuman Desa Tanjungsari telah siap. Daftar
          berita akan ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </section>
  );
}
