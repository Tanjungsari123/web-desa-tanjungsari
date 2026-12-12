import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullseye,
  faLandmark,
  faListCheck,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import type { PerangkatDesaItem, ProfilDesa } from '../lib/types';
import {
  ambilInisialPerangkat,
  getPerangkatDesa,
  getProfilDesa,
} from '../lib/profil';
import { usePageMeta } from '../lib/seo';
import DummyBadge from '../components/DummyBadge';
import StatusMuatData from '../components/StatusMuatData';

export default function Profil() {
  usePageMeta(
    'Profil Desa — Desa Tanjungsari',
    'Sejarah singkat, visi dan misi pembangunan, serta susunan perangkat Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.',
  );

  const [profil, setProfil] = useState<ProfilDesa | null>(null);
  const [memuatProfil, setMemuatProfil] = useState(true);
  const [galatProfil, setGalatProfil] = useState<string | null>(null);

  const [perangkat, setPerangkat] = useState<PerangkatDesaItem[]>([]);
  const [memuatPerangkat, setMemuatPerangkat] = useState(true);
  const [galatPerangkat, setGalatPerangkat] = useState<string | null>(null);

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

  const muatPerangkat = useCallback(async () => {
    setMemuatPerangkat(true);
    setGalatPerangkat(null);
    try {
      const data = await getPerangkatDesa();
      setPerangkat(data);
    } catch {
      setGalatPerangkat(
        'Daftar perangkat desa gagal dimuat. Silakan coba muat ulang.',
      );
    } finally {
      setMemuatPerangkat(false);
    }
  }, []);

  useEffect(() => {
    void muatProfil();
    void muatPerangkat();
  }, [muatProfil, muatPerangkat]);

  return (
    <div>
      {/* Kepala Halaman */}
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-full border border-border-subtle bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary-text">
              Tentang Desa
            </span>
            <DummyBadge />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-content sm:text-4xl lg:text-[2.75rem]">
            Profil Desa Tanjungsari
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
            Mengenal sejarah singkat, visi dan misi pembangunan, serta susunan
            perangkat Pemerintah Desa Tanjungsari, Kecamatan Sukaresik,
            Kabupaten Tasikmalaya.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:space-y-16 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Bagian Sejarah & Visi Misi */}
        {memuatProfil ? (
          <div
            role="status"
            className="card-surface rounded-2xl p-8 text-center text-base text-content-muted"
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
              aria-labelledby="judul-sejarah-desa"
              className="card-surface rounded-2xl p-6 sm:p-10"
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                  <FontAwesomeIcon
                    icon={faLandmark}
                    className="h-5 w-5"
                    aria-hidden="true"
                  />
                </div>
                <h2
                  id="judul-sejarah-desa"
                  className="text-2xl font-bold tracking-tight text-content"
                >
                  Sejarah Singkat
                </h2>
                <DummyBadge />
              </div>

              <div className="mt-6 max-w-[68ch] space-y-4 text-base leading-[1.7] text-content-muted sm:text-[17px]">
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
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <h2 id="judul-visi-misi" className="sr-only">
                Visi dan Misi Desa Tanjungsari
              </h2>

              {/* Kartu Visi */}
              <div className="flex flex-col justify-between rounded-2xl bg-footer-bg p-7 text-footer-text shadow-sm sm:p-9 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                      <FontAwesomeIcon
                        icon={faBullseye}
                        className="h-5 w-5"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-editorial text-2xl font-bold text-white">
                      Visi Desa
                    </h3>
                  </div>

                  <p className="mt-6 text-lg font-medium leading-relaxed text-footer-text">
                    &ldquo;{profil.visi}&rdquo;
                  </p>
                </div>

                <p className="mt-8 border-t border-white/15 pt-4 text-sm text-footer-muted">
                  Pemerintah Desa Tanjungsari, Kec. Sukaresik
                </p>
              </div>

              {/* Kartu Misi */}
              <div className="card-surface rounded-2xl p-6 sm:p-9 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                    <FontAwesomeIcon
                      icon={faListCheck}
                      className="h-5 w-5"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-content">
                    Misi Desa
                  </h3>
                  <DummyBadge />
                </div>

                {profil.misi.length === 0 ? (
                  <p className="mt-5 text-base text-content-muted">
                    Daftar misi desa belum tersedia.
                  </p>
                ) : (
                  <ol className="mt-6 space-y-4">
                    {profil.misi.map((butirMisi, indeks) => (
                      <li
                        key={indeks}
                        className="flex items-start gap-3.5 text-base leading-relaxed text-content"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-text">
                          {indeks + 1}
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
          </>
        )}

        {/* Bagian Daftar Perangkat Desa */}
        <section aria-labelledby="judul-perangkat-desa">
          <div className="mb-8 max-w-[65ch]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text">
                <FontAwesomeIcon
                  icon={faUsers}
                  className="h-5 w-5"
                  aria-hidden="true"
                />
              </div>
              <h2
                id="judul-perangkat-desa"
                className="text-2xl font-bold tracking-tight text-content sm:text-3xl"
              >
                Perangkat Desa
              </h2>
              <DummyBadge />
            </div>
            <p className="mt-2.5 text-base leading-relaxed text-content-muted">
              Susunan perangkat Pemerintah Desa Tanjungsari yang melayani
              masyarakat.
            </p>
          </div>

          {memuatPerangkat ? (
            <div
              role="status"
              className="card-surface rounded-2xl p-8 text-center text-base text-content-muted"
            >
              Memuat daftar perangkat desa...
            </div>
          ) : galatPerangkat ? (
            <StatusMuatData
              jenis="gagal"
              pesan={galatPerangkat}
              onMuatUlang={muatPerangkat}
            />
          ) : perangkat.length === 0 ? (
            <StatusMuatData
              jenis="kosong"
              pesan="Daftar perangkat desa belum tersedia."
              onMuatUlang={muatPerangkat}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {perangkat.map((orang) => {
                const inisial = ambilInisialPerangkat(
                  orang.nama,
                  orang.jabatan,
                );

                return (
                  <article
                    key={orang.id}
                    className="card-surface flex flex-col items-center rounded-2xl p-6 text-center"
                  >
                    {orang.foto_url ? (
                      <img
                        src={orang.foto_url}
                        alt={`Foto ${orang.nama} — ${orang.jabatan}`}
                        width={64}
                        height={64}
                        loading="lazy"
                        className="h-16 w-16 rounded-full border border-border-subtle object-cover"
                      />
                    ) : (
                      <div
                        aria-label={`Avatar inisial ${orang.jabatan}`}
                        className="font-editorial flex h-16 w-16 items-center justify-center rounded-full border border-border-strong bg-primary-soft text-xl font-bold tracking-wide text-primary-text"
                      >
                        {inisial}
                      </div>
                    )}

                    <span className="mt-4 inline-block rounded-full border border-border-subtle bg-surface-subtle px-3 py-1 text-xs font-semibold text-primary-text">
                      {orang.jabatan}
                    </span>

                    <h3 className="mt-3 w-full break-words font-sans text-base font-bold text-content">
                      {orang.nama}
                    </h3>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
