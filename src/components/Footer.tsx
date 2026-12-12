import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { InfoDesa } from '../lib/types';
import { getInfoDesa } from '../lib/infoDesa';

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
    <footer className="mt-auto border-t border-primary/20 bg-primary-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Kolom 1: Identitas Desa */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 min-w-[52px] items-center justify-center rounded-lg border border-white/25 bg-white/10 px-2 text-xs font-bold tracking-wider text-surface-cream">
                [LOGO]
              </div>
              <div>
                <p className="text-lg font-bold leading-snug text-white">
                  Desa Tanjungsari
                </p>
                <p className="text-sm text-surface-cream/80">
                  Kec. Sukaresik, Kab. Tasikmalaya
                </p>
              </div>
            </div>
            <p className="mt-4 text-base text-surface-cream/85">
              Website resmi informasi publik dan panduan layanan warga Pemerintah
              Desa Tanjungsari.
            </p>
          </div>

          {/* Kolom 2: Navigasi */}
          <div>
            <h2 className="text-base font-bold tracking-wide text-surface-cream">
              Menu Utama
            </h2>
            <ul className="mt-3 flex flex-col gap-1">
              {TAUTAN_CEPAT.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="inline-flex min-h-[44px] items-center text-base text-surface-cream/85 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Informasi Kantor */}
          <div>
            <h2 className="text-base font-bold tracking-wide text-surface-cream">
              Kantor Desa
            </h2>
            <div className="mt-3 space-y-2 break-words text-base text-surface-cream/85">
              <p>{alamat}</p>
              <p>Jam pelayanan: {jamPelayanan}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-surface-cream/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten
            Tasikmalaya.
          </p>
          <p className="font-medium text-surface-cream">
            Terakhir diperbarui: {terakhirDiperbarui}
          </p>
        </div>
      </div>
    </footer>
  );
}
