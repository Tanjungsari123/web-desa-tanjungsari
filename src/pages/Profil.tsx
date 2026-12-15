import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import type { ProfilDesa } from '../lib/types';
import { getProfilDesa } from '../lib/profil';
import { usePageMeta } from '../lib/seo';
import KepalaHalaman from '../components/KepalaHalaman';
import StatusMuatData from '../components/StatusMuatData';

export default function Profil() {
  const { hash } = useLocation();

  usePageMeta(
    'Profil Desa | Desa Tanjungsari',
    'Sejarah singkat serta visi dan misi pembangunan Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [profil, setProfil] = useState<ProfilDesa | null>(null);
  const [memuatProfil, setMemuatProfil] = useState(true);
  const [galatProfil, setGalatProfil] = useState<string | null>(null);

  const muatProfil = useCallback(async () => {
    setMemuatProfil(true);
    setGalatProfil(null);
    try {
      const data = await getProfilDesa();
      setProfil(data);
    } catch {
      setGalatProfil(
        'Informasi sejarah dan visi misi desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatProfil(false);
    }
  }, []);

  useEffect(() => {
    void muatProfil();
  }, [muatProfil]);

  if (hash === '#perangkat-desa') {
    return <Navigate to="/perangkat-desa" replace />;
  }

  return (
    <div>
      <KepalaHalaman
        kicker="Tentang Desa"
        judul="Profil Desa Tanjungsari"
        deskripsi="Mengenal sejarah singkat serta visi dan misi pembangunan Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya."
        identitas="profil"
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        {memuatProfil ? (
          <div
            role="status"
            className="card-surface rounded-md p-7 text-center text-base text-content-muted"
          >
            Memuat informasi profil desa...
          </div>
        ) : galatProfil ? (
          <StatusMuatData
            jenis="gagal"
            pesan={galatProfil}
            onMuatUlang={muatProfil}
          />
        ) : !profil ? (
          <StatusMuatData
            jenis="kosong"
            pesan="Informasi profil desa belum tersedia."
            onMuatUlang={muatProfil}
          />
        ) : (
          <>
            {/* Sejarah Singkat */}
            <section
              id="sejarah-desa"
              aria-labelledby="judul-sejarah-desa"
              className="card-surface rounded-md p-5 sm:p-9"
            >
              <p className="kicker-editorial">Latar Belakang</p>
              <h2
                id="judul-sejarah-desa"
                className="mt-2 text-2xl font-bold tracking-tight text-content sm:text-3xl"
              >
                Sejarah Singkat
              </h2>

              <div className="mt-4 max-w-[68ch] space-y-3.5 border-t border-border-subtle pt-4 text-[15px] leading-[1.72] text-content-muted sm:mt-5 sm:space-y-4 sm:pt-5 sm:text-[17px]">
                {profil.sejarah.length === 0 ? (
                  <p>Naskah sejarah singkat desa belum tersedia.</p>
                ) : (
                  profil.sejarah.map((paragraf, indeks) => (
                    <p key={indeks}>{paragraf}</p>
                  ))
                )}
              </div>
            </section>

            {/* Visi dan Misi */}
            <section
              aria-labelledby="judul-visi-misi"
              className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6"
            >
              <h2 id="judul-visi-misi" className="sr-only">
                Visi dan Misi Desa Tanjungsari
              </h2>

              {/* Kartu Visi */}
              <div className="bg-pattern-gelap flex flex-col justify-between rounded-md border border-border-subtle bg-footer-bg p-6 text-footer-text sm:p-8 lg:col-span-5">
                <div>
                  <p className="text-xs font-bold tracking-[0.14em] text-footer-muted uppercase">
                    Arah Pembangunan
                  </p>
                  <h3 className="font-editorial mt-2 text-2xl font-bold text-white">
                    Visi Desa
                  </h3>

                  <p className="mt-4 border-l-2 border-white/35 pl-4 text-base font-medium leading-relaxed text-footer-text sm:mt-5 sm:text-lg">
                    &ldquo;{profil.visi}&rdquo;
                  </p>
                </div>

                <p className="mt-6 border-t border-white/15 pt-3.5 text-xs text-footer-muted sm:mt-8 sm:pt-4">
                  Pemerintah Desa Tanjungsari, Kec. Sukaresik
                </p>
              </div>

              {/* Kartu Misi */}
              <div className="card-surface rounded-md p-5 sm:p-8 lg:col-span-7">
                <p className="kicker-editorial">Langkah Kerja</p>
                <h3 className="font-editorial mt-2 text-2xl font-bold text-content">
                  Misi Desa
                </h3>

                {profil.misi.length === 0 ? (
                  <p className="mt-4 text-base text-content-muted">
                    Daftar misi desa belum tersedia.
                  </p>
                ) : (
                  <ol className="mt-4 divide-y divide-border-subtle border-t border-border-subtle sm:mt-5">
                    {profil.misi.map((butirMisi, indeks) => (
                      <li
                        key={indeks}
                        className="flex items-start gap-3.5 py-3 text-[15px] leading-relaxed text-content sm:gap-4 sm:py-3.5 sm:text-base"
                      >
                        <span className="font-editorial pt-0.5 text-sm font-bold text-primary-text">
                          0{indeks + 1}
                        </span>
                        <span className="min-w-0 text-content-muted">
                          {butirMisi}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>

            {/* Tautan Lanjutan ke Struktur Perangkat & Lembaga */}
            <section
              aria-label="Tautan tata kelola pemerintahan desa"
              className="card-surface flex flex-col justify-between gap-4 rounded-md p-5 sm:flex-row sm:items-center sm:p-7"
            >
              <div className="max-w-[60ch]">
                <p className="kicker-editorial">Tata Kelola Desa</p>
                <p className="mt-1 text-[15px] leading-relaxed text-content-muted sm:text-base">
                  Lihat susunan pejabat pada bagan struktur perangkat desa atau
                  kenali peran lembaga kemasyarakatan Desa Tanjungsari.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/perangkat-desa"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-active"
                >
                  <span>Bagan Perangkat Desa</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  to="/lembaga"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
                >
                  <span>Lembaga Masyarakat</span>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
