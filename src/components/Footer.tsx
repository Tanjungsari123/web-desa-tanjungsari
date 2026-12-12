import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { InfoDesa } from '../lib/types';
import { getInfoDesa } from '../lib/infoDesa';
import LogoDesa from './LogoDesa';

const TAUTAN_CEPAT = [
  { label: 'Beranda', path: '/' },
  { label: 'Profil Desa', path: '/profil' },
  { label: 'Berita', path: '/berita' },
  { label: 'Layanan Surat', path: '/layanan-surat' },
  { label: 'Kontak', path: '/kontak' },
];

export default function Footer() {
  const [infoDesa, setInfoDesa] = useState<InfoDesa | null>(null);

  useEffect(() => {
    getInfoDesa()
      .then((data) => setInfoDesa(data))
      .catch(() => {
        setInfoDesa(null);
      });
  }, []);

  const alamat =
    infoDesa?.alamat_kantor ?? '[Alamat Kantor Desa Tanjungsari]';
  const jamPelayanan =
    infoDesa?.jam_pelayanan ?? '[Jam Pelayanan Desa]';
  const terakhirDiperbarui =
    infoDesa?.terakhir_diperbarui ?? '[TANGGAL]';

  return (
    <footer className="mt-auto border-t border-border-subtle bg-footer-bg text-footer-text">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Kolom 1: Identitas Desa */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <LogoDesa variant="footer" />
              <div>
                <p className="font-editorial text-xl font-bold leading-snug text-white">
                  Desa Tanjungsari
                </p>
                <p className="text-sm text-footer-muted">
                  Kec. Sukaresik, Kab. Tasikmalaya
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-footer-muted">
              Portal resmi informasi publik, pengumuman kegiatan warga, dan
              panduan layanan administrasi Pemerintah Desa Tanjungsari.
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="md:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-wider text-white uppercase">
              Navigasi
            </h2>
            <ul className="mt-3 flex flex-col gap-0.5">
              {TAUTAN_CEPAT.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="inline-flex min-h-[44px] items-center text-base text-footer-muted underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Informasi Kantor */}
          <div className="md:col-span-4">
            <h2 className="font-sans text-sm font-bold tracking-wider text-white uppercase">
              Kantor Desa
            </h2>
            <div className="mt-3 space-y-2.5 break-words text-base leading-relaxed text-footer-muted">
              <p>{alamat}</p>
              <p>Jam pelayanan: {jamPelayanan}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-footer-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten
            Tasikmalaya.
          </p>
          <p className="font-medium text-white">
            Terakhir diperbarui: {terakhirDiperbarui}
          </p>
        </div>
      </div>
    </footer>
  );
}
