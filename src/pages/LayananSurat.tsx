import { useEffect } from 'react';

export default function LayananSurat() {
  useEffect(() => {
    document.title = 'Layanan Surat — Desa Tanjungsari';
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border-subtle bg-white p-8 shadow-xs sm:p-10">
        <span className="inline-block rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary">
          Pelayanan Warga
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl">
          Layanan Surat
        </h1>
        <p className="mt-4 max-w-2xl text-base text-content-muted">
          Halaman Layanan Surat Desa Tanjungsari telah siap. Daftar persyaratan
          surat akan ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </section>
  );
}
