import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { InfoDesa } from '../lib/types';
import { getInfoDesa } from '../lib/infoDesa';
import LogoDesa from './LogoDesa';

const TAUTAN_PROFIL = [
  { label: 'Profil & Sejarah', path: '/profil' },
  { label: 'Perangkat Desa', path: '/perangkat-desa' },
  { label: 'Lembaga Masyarakat', path: '/lembaga' },
  { label: 'Peta Wilayah Desa', path: '/peta-desa' },
  { label: 'Statistik & Infografis', path: '/statistik' },
];

const TAUTAN_LAYANAN = [
  { label: 'Layanan Surat Warga', path: '/layanan-surat' },
  { label: 'Berita & Pengumuman', path: '/berita' },
  { label: 'UMKM Unggulan', path: '/umkm' },
  { label: 'Wisata Desa', path: '/wisata' },
  { label: 'Kontak Kantor Desa', path: '/kontak' },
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
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-8 lg:gap-10">
          {/* Kolom 1: Identitas Desa */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <LogoDesa variant="footer" />
              <div>
                <p className="font-editorial text-lg font-bold leading-snug text-white sm:text-xl">
                  Desa Tanjungsari
                </p>
                <p className="text-xs text-footer-muted sm:text-sm">
                  Kec. Sukaresik, Kab. Tasikmalaya
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-footer-muted sm:mt-4 sm:text-[15px]">
              Portal resmi informasi publik, potensi lokal, dan panduan layanan
              administrasi Pemerintah Desa Tanjungsari.
            </p>
          </div>

          {/* Kolom 2 & 3: Dua Kolom Berdampingan di HP maupun Desktop */}
          <div className="grid grid-cols-2 gap-5 sm:gap-8 md:col-span-5">
            <div>
              <h2 className="font-sans text-xs font-bold tracking-widest text-white uppercase">
                Profil &amp; Data
              </h2>
              <ul className="mt-2.5 flex flex-col">
                {TAUTAN_PROFIL.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="inline-flex min-h-[34px] items-center py-1 text-[13px] leading-snug text-footer-muted underline-offset-4 transition-colors hover:text-white hover:underline sm:min-h-[36px] sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-sans text-xs font-bold tracking-widest text-white uppercase">
                Layanan &amp; Potensi
              </h2>
              <ul className="mt-2.5 flex flex-col">
                {TAUTAN_LAYANAN.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="inline-flex min-h-[34px] items-center py-1 text-[13px] leading-snug text-footer-muted underline-offset-4 transition-colors hover:text-white hover:underline sm:min-h-[36px] sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kolom 4: Informasi Kantor */}
          <div className="border-t border-white/10 pt-5 md:col-span-3 md:border-t-0 md:pt-0">
            <h2 className="font-sans text-xs font-bold tracking-widest text-white uppercase">
              Kantor Desa
            </h2>
            <div className="mt-2.5 space-y-2 break-words text-[13px] leading-relaxed text-footer-muted sm:text-sm">
              <p>{alamat}</p>
              <p>Jam pelayanan: {jamPelayanan}</p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-footer-muted sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:pt-6 sm:text-sm">
          <p>
            &copy; Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten
            Tasikmalaya.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="font-medium text-white">
              Terakhir diperbarui: {terakhirDiperbarui}
            </p>
            <span aria-hidden="true" className="hidden text-white/25 sm:inline">
              |
            </span>
            <Link
              to="/admin"
              className="inline-flex min-h-[28px] items-center text-xs text-footer-muted underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Login Perangkat Desa
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
