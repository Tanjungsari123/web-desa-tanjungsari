import { useEffect } from 'react';

export default function Beranda() {
  useEffect(() => {
    document.title = 'Beranda — Desa Tanjungsari';
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-subtle bg-white p-8 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
          Portal Resmi Desa
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
          Beranda
        </h1>
        <p className="mt-4 max-w-2xl text-base text-content-muted">
          Halaman Beranda Desa Tanjungsari telah siap. Konten utama beranda akan
          ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </section>
  );
}
