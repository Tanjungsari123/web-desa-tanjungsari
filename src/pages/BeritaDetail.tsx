import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCalendarDays,
  faComments,
  faFileLines,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import type { BeritaItem } from '../lib/types';
import { formatTanggalIndonesia, getBeritaById } from '../lib/berita';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function BeritaDetail() {
  const { id } = useParams<{ id: string }>();
  const [berita, setBerita] = useState<BeritaItem | null>(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  const muatDetail = useCallback(async () => {
    setSedangMemuat(true);
    setPesanGalat(null);

    const idAngka = Number(id);
    if (!id || Number.isNaN(idAngka) || idAngka <= 0) {
      setBerita(null);
      setSedangMemuat(false);
      return;
    }

    try {
      const data = await getBeritaById(idAngka);
      setBerita(data);
    } catch {
      setPesanGalat(
        'Isi pengumuman gagal dimuat saat ini. Silakan coba muat ulang.',
      );
    } finally {
      setSedangMemuat(false);
    }
  }, [id]);

  useEffect(() => {
    void muatDetail();
  }, [muatDetail]);

  useEffect(() => {
    if (sedangMemuat) {
      document.title = 'Memuat Pengumuman — Desa Tanjungsari';
    } else if (berita) {
      document.title = `${berita.judul} — Desa Tanjungsari`;
    } else {
      document.title = 'Pengumuman Tidak Ditemukan — Desa Tanjungsari';
    }
  }, [berita, sedangMemuat]);

  const daftarParagraf = berita
    ? berita.isi
        .split(/\n\s*\n/)
        .map((paragraf) => paragraf.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Navigasi Kembali */}
      <div className="mb-6">
        <Link
          to="/berita"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border-subtle bg-white px-4 py-2 text-base font-semibold text-primary shadow-2xs transition-colors hover:bg-primary-light"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="h-4 w-4"
            aria-hidden="true"
          />
          <span>Kembali ke daftar berita</span>
        </Link>
      </div>

      {/* Konten Berdasarkan Status Data */}
      {sedangMemuat ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-border-subtle bg-white p-10 text-center shadow-xs"
        >
          <div className="inline-flex items-center gap-3 text-base font-semibold text-primary">
            <FontAwesomeIcon
              icon={faSpinner}
              className="h-5 w-5 animate-spin"
              aria-hidden="true"
            />
            <span>Memuat isi pengumuman...</span>
          </div>
        </div>
      ) : pesanGalat ? (
        <StatusMuatData
          jenis="gagal"
          pesan={pesanGalat}
          onMuatUlang={muatDetail}
        />
      ) : !berita ? (
        <div className="space-y-4">
          <StatusMuatData
            jenis="kosong"
            pesan="Pengumuman yang Anda cari tidak ditemukan atau belum diterbitkan."
          />
          <div className="text-center">
            <Link
              to="/berita"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              <FontAwesomeIcon
                icon={faArrowLeft}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span>Lihat semua pengumuman</span>
            </Link>
          </div>
        </div>
      ) : (
        <article className="overflow-hidden rounded-2xl border border-border-subtle bg-white p-6 shadow-xs sm:p-10">
          <header className="border-b border-border-subtle pb-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <FontAwesomeIcon
                  icon={faCalendarDays}
                  className="h-4 w-4"
                  aria-hidden="true"
                />
                <time dateTime={berita.dibuat_pada}>
                  {formatTanggalIndonesia(berita.dibuat_pada)}
                </time>
              </span>
              <DummyBadge />
            </div>

            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-content sm:text-3xl lg:text-4xl">
              {berita.judul}
            </h1>
          </header>

          {berita.gambar_url && (
            <div className="mt-6 overflow-hidden rounded-xl border border-border-subtle">
              <img
                src={berita.gambar_url}
                alt={berita.judul}
                loading="lazy"
                className="max-h-[420px] w-full object-cover"
              />
            </div>
          )}

          <div className="mt-6 space-y-4 text-base leading-relaxed text-content sm:text-lg">
            {daftarParagraf.map((paragraf, indeks) => (
              <p key={indeks}>{paragraf}</p>
            ))}
          </div>

          {/* Tautan Bantuan Lanjutan */}
          <footer className="mt-10 flex flex-col gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <Link
              to="/layanan-surat"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-base font-semibold text-content transition-colors hover:bg-primary-light hover:text-primary"
            >
              <FontAwesomeIcon
                icon={faFileLines}
                className="h-4 w-4 text-primary"
                aria-hidden="true"
              />
              <span>Cek syarat layanan surat</span>
            </Link>

            <Link
              to="/kontak"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              <FontAwesomeIcon
                icon={faComments}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span>Hubungi kantor desa</span>
            </Link>
          </footer>
        </article>
      )}
    </div>
  );
}
