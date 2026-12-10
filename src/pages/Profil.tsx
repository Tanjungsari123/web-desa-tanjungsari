import { useEffect } from 'react';

export default function Profil() {
  useEffect(() => {
    document.title = 'Profil Desa — Desa Tanjungsari';
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-subtle bg-white p-8 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
          Tentang Desa
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
          Profil Desa
        </h1>
        <p className="mt-4 max-w-2xl text-base text-content-muted">
          Halaman Profil Desa Tanjungsari telah siap. Informasi sejarah, visi
          misi, dan perangkat desa akan ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </section>
  );
}
