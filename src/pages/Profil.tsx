import { useCallback, useEffect, useState } from 'react';
import type { PerangkatDesaItem, ProfilDesa } from '../lib/types';
import { getPerangkatDesa, getProfilDesa } from '../lib/profil';
import { usePageMeta } from '../lib/seo';
import BaganPerangkatDesa from '../components/BaganPerangkatDesa';
import StatusMuatData from '../components/StatusMuatData';

export default function Profil() {
  usePageMeta(
    'Profil Desa | Desa Tanjungsari',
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
      <section className="bg-pattern-anyaman border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="kicker-editorial">Tentang Desa</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-content sm:text-4xl lg:text-[2.65rem]">
            Profil Desa Tanjungsari
          </h1>
          <p className="mt-3 max-w-[65ch] text-base leading-[1.7] text-content-muted sm:text-lg">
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
            className="card-surface rounded-md p-8 text-center text-base text-content-muted"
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
              className="card-surface rounded-md p-6 sm:p-10"
            >
              <p className="kicker-editorial">Latar Belakang</p>
              <h2
                id="judul-sejarah-desa"
                className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
              >
                Sejarah Singkat
              </h2>

              <div className="mt-5 max-w-[68ch] space-y-4 border-t border-border-subtle pt-5 text-base leading-[1.75] text-content-muted sm:text-[17px]">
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
              <div className="bg-pattern-gelap flex flex-col justify-between rounded-md border border-border-subtle bg-footer-bg p-7 text-footer-text lg:col-span-5 sm:p-9">
                <div>
                  <p className="text-xs font-bold tracking-[0.14em] text-footer-muted uppercase">
                    Arah Pembangunan
                  </p>
                  <h3 className="font-editorial mt-2 text-2xl font-bold text-white">
                    Visi Desa
                  </h3>

                  <p className="mt-5 border-l-2 border-white/35 pl-4 text-lg font-medium leading-relaxed text-footer-text">
                    &ldquo;{profil.visi}&rdquo;
                  </p>
                </div>

                <p className="mt-8 border-t border-white/15 pt-4 text-xs text-footer-muted">
                  Pemerintah Desa Tanjungsari, Kec. Sukaresik
                </p>
              </div>

              {/* Kartu Misi */}
              <div className="card-surface rounded-md p-6 sm:p-9 lg:col-span-7">
                <p className="kicker-editorial">Langkah Kerja</p>
                <h3 className="font-editorial mt-2 text-2xl font-bold text-content">
                  Misi Desa
                </h3>

                {profil.misi.length === 0 ? (
                  <p className="mt-5 text-base text-content-muted">
                    Daftar misi desa belum tersedia.
                  </p>
                ) : (
                  <ol className="mt-5 divide-y divide-border-subtle border-t border-border-subtle">
                    {profil.misi.map((butirMisi, indeks) => (
                      <li
                        key={indeks}
                        className="flex items-start gap-4 py-3.5 text-base leading-relaxed text-content"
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
          </>
        )}

        {/* Bagian Struktur Organisasi & Bagan Pohon Perangkat Desa */}
        <section
          id="perangkat-desa"
          aria-labelledby="judul-perangkat-desa"
          className="scroll-mt-24"
        >
          <div className="mb-8 max-w-[68ch]">
            <p className="kicker-editorial">Pemerintahan Desa</p>
            <h2
              id="judul-perangkat-desa"
              className="mt-2.5 text-2xl font-bold tracking-tight text-content sm:text-3xl"
            >
              Struktur Organisasi Perangkat Desa
            </h2>
            <p className="mt-2 text-base leading-relaxed text-content-muted">
              Bagan susunan perangkat Pemerintah Desa Tanjungsari. Pilih salah
              satu kotak jabatan untuk membaca masa jabatan serta rincian tugas
              pokok dan fungsi pelayanan (tupoksi).
            </p>
          </div>

          {memuatPerangkat ? (
            <div
              role="status"
              className="card-surface rounded-md p-8 text-center text-base text-content-muted"
            >
              Memuat struktur perangkat desa...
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
            <BaganPerangkatDesa daftarPerangkat={perangkat} />
          )}
        </section>
      </div>
    </div>
  );
}
