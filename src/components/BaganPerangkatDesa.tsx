import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarCheck,
  faChevronRight,
  faClipboardCheck,
} from '@fortawesome/free-solid-svg-icons';
import type { PerangkatDesaItem } from '../lib/types';
import {
  ambilInisialPerangkat,
  ambilLabelKategoriJabatan,
} from '../lib/profil';
import ModalDetail from './ModalDetail';

interface BaganPerangkatDesaProps {
  daftarPerangkat: PerangkatDesaItem[];
}

interface KotakPejabatProps {
  pejabat: PerangkatDesaItem;
  utama?: boolean;
  onPilih: (pejabat: PerangkatDesaItem) => void;
}

function KotakPejabat({ pejabat, utama = false, onPilih }: KotakPejabatProps) {
  const inisial = ambilInisialPerangkat(pejabat.nama, pejabat.jabatan);

  return (
    <button
      type="button"
      onClick={() => onPilih(pejabat)}
      aria-haspopup="dialog"
      className={`card-interaktif group flex w-full items-center gap-3 rounded-md p-3.5 text-left sm:gap-3.5 sm:p-4.5 ${
        utama
          ? 'border-t-[3px] border-t-primary'
          : 'border-l-[3px] border-l-primary'
      }`}
    >
      {pejabat.foto_url ? (
        <img
          src={pejabat.foto_url}
          alt={`Foto ${pejabat.nama}, ${pejabat.jabatan}`}
          width={52}
          height={52}
          loading="lazy"
          className="h-11 w-11 shrink-0 rounded border border-border-subtle object-cover sm:h-13 sm:w-13"
        />
      ) : (
        <div
          aria-hidden="true"
          className={`font-editorial flex h-11 w-11 shrink-0 items-center justify-center rounded border text-sm font-bold tracking-wide sm:h-13 sm:w-13 sm:text-base ${
            utama
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-subtle bg-surface-subtle text-primary-text'
          }`}
        >
          {inisial}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-wider text-primary-text uppercase">
          {pejabat.jabatan}
        </p>
        <p className="mt-0.5 break-words font-sans text-sm font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:mt-1 sm:text-[15px]">
          {pejabat.nama}
        </p>
      </div>

      <span
        aria-hidden="true"
        className="inline-flex h-6 w-6 shrink-0 self-center items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
      >
        <FontAwesomeIcon
          icon={faChevronRight}
          className="h-2.5 w-2.5 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </span>
    </button>
  );
}

export default function BaganPerangkatDesa({
  daftarPerangkat,
}: BaganPerangkatDesaProps) {
  const [pejabatDipilih, setPejabatDipilih] =
    useState<PerangkatDesaItem | null>(null);

  const kepalaDesa =
    daftarPerangkat.find((p) => p.kategori_jabatan === 'kepala_desa') ??
    daftarPerangkat[0];

  const sisaPerangkat = daftarPerangkat.filter((p) => p.id !== kepalaDesa?.id);

  const unsurSekretariat = sisaPerangkat.filter(
    (p) => p.kategori_jabatan === 'sekretariat',
  );
  const sekretarisDesa =
    unsurSekretariat.find((p) => /sekretaris/i.test(p.jabatan)) ??
    unsurSekretariat[0] ??
    null;
  const daftarKaur = unsurSekretariat.filter(
    (p) => p.id !== sekretarisDesa?.id,
  );

  const daftarKasi = sisaPerangkat.filter(
    (p) => p.kategori_jabatan === 'pelaksana_teknis',
  );

  const daftarKadus = sisaPerangkat.filter(
    (p) => p.kategori_jabatan === 'kewilayahan',
  );

  // Jaga agar pejabat dengan kategori baru tetap tampil apabila ditambahkan kelak
  const idTerpakai = new Set<number>([
    ...(kepalaDesa ? [kepalaDesa.id] : []),
    ...(sekretarisDesa ? [sekretarisDesa.id] : []),
    ...daftarKaur.map((p) => p.id),
    ...daftarKasi.map((p) => p.id),
    ...daftarKadus.map((p) => p.id),
  ]);
  const perangkatLainnya = sisaPerangkat.filter((p) => !idTerpakai.has(p.id));
  const daftarKasiLengkap = [...daftarKasi, ...perangkatLainnya];

  if (!kepalaDesa) {
    return null;
  }

  return (
    <div>
      {/* =========================================================
          TAMPILAN DESKTOP (lg: >= 1024px) - Bagan Pohon Hirarki
         ========================================================= */}
      <div
        className="bg-pattern-topo hidden rounded-md border border-border-subtle bg-surface p-8 lg:block xl:p-10"
        aria-label="Bagan organisasi Pemerintah Desa Tanjungsari"
      >
        {/* Tingkat 1: Kepala Desa */}
        <div className="mx-auto max-w-[340px]">
          <p className="mb-2 text-center text-[11px] font-bold tracking-[0.14em] text-content-muted uppercase">
            Pimpinan Pemerintah Desa
          </p>
          <KotakPejabat
            pejabat={kepalaDesa}
            utama
            onPilih={setPejabatDipilih}
          />
        </div>

        {/* Garis Vertikal Kepala Desa -> Sekretaris Desa */}
        {sekretarisDesa && (
          <>
            <div
              aria-hidden="true"
              className="mx-auto h-7 w-0.5 bg-border-strong"
            />
            <div className="mx-auto max-w-[340px]">
              <p className="mb-2 text-center text-[11px] font-bold tracking-[0.14em] text-content-muted uppercase">
                Koordinator Sekretariat
              </p>
              <KotakPejabat
                pejabat={sekretarisDesa}
                onPilih={setPejabatDipilih}
              />
            </div>
          </>
        )}

        {/* Garis Cabang ke Unsur Sekretariat (Kaur) & Pelaksana Teknis (Kasi) */}
        {(daftarKaur.length > 0 || daftarKasiLengkap.length > 0) && (
          <>
            <div
              aria-hidden="true"
              className="mx-auto h-7 w-0.5 bg-border-strong"
            />

            <div className="relative -mx-5 grid grid-cols-2">
              {/* Garis Batang Tengah Berkelanjutan menuju Kepala Dusun */}
              {daftarKadus.length > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-border-strong"
                />
              )}

              {/* Cabang Kiri: Kepala Urusan (Kaur) */}
              <div className="relative px-5 pt-6">
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 left-1/2 h-0.5 bg-border-strong"
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-border-strong"
                />

                <div className="rounded-md border border-border-subtle bg-canvas p-5">
                  <div className="border-b border-border-subtle pb-3">
                    <p className="kicker-editorial">Unsur Sekretariat</p>
                    <h3 className="mt-1 font-sans text-base font-bold text-content">
                      Kepala Urusan (Kaur)
                    </h3>
                  </div>

                  {daftarKaur.length === 0 ? (
                    <p className="mt-4 text-sm text-content-muted">
                      Belum ada data Kepala Urusan.
                    </p>
                  ) : (
                    <div className="mt-4 ml-3 space-y-3 border-l-2 border-border-strong pl-4">
                      {daftarKaur.map((pejabat) => (
                        <div key={pejabat.id} className="relative">
                          <span
                            aria-hidden="true"
                            className="absolute top-7 -left-4 h-0.5 w-3 bg-border-strong"
                          />
                          <KotakPejabat
                            pejabat={pejabat}
                            onPilih={setPejabatDipilih}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Cabang Kanan: Kepala Seksi (Kasi) */}
              <div className="relative px-5 pt-6">
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-1/2 left-0 h-0.5 bg-border-strong"
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-border-strong"
                />

                <div className="rounded-md border border-border-subtle bg-canvas p-5">
                  <div className="border-b border-border-subtle pb-3">
                    <p className="kicker-editorial">Unsur Pelaksana Teknis</p>
                    <h3 className="mt-1 font-sans text-base font-bold text-content">
                      Kepala Seksi (Kasi)
                    </h3>
                  </div>

                  {daftarKasiLengkap.length === 0 ? (
                    <p className="mt-4 text-sm text-content-muted">
                      Belum ada data Kepala Seksi.
                    </p>
                  ) : (
                    <div className="mt-4 ml-3 space-y-3 border-l-2 border-border-strong pl-4">
                      {daftarKasiLengkap.map((pejabat) => (
                        <div key={pejabat.id} className="relative">
                          <span
                            aria-hidden="true"
                            className="absolute top-7 -left-4 h-0.5 w-3 bg-border-strong"
                          />
                          <KotakPejabat
                            pejabat={pejabat}
                            onPilih={setPejabatDipilih}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tingkat 4: Pelaksana Kewilayahan (Kepala Dusun) */}
        {daftarKadus.length > 0 && (
          <>
            <div
              aria-hidden="true"
              className="mx-auto h-8 w-0.5 bg-border-strong"
            />

            <div className="mx-auto mb-3 max-w-md text-center">
              <p className="kicker-editorial">Unsur Pelaksana Kewilayahan</p>
              <h3 className="mt-0.5 font-sans text-base font-bold text-content">
                Kepala Dusun
              </h3>
            </div>

            <div
              aria-hidden="true"
              className="mx-auto h-4 w-0.5 bg-border-strong"
            />

            <div
              className="-mx-2 grid"
              style={{
                gridTemplateColumns: `repeat(${daftarKadus.length}, minmax(0, 1fr))`,
              }}
            >
              {daftarKadus.map((pejabat, indeks) => {
                const apakahPertama = indeks === 0;
                const apakahTerakhir = indeks === daftarKadus.length - 1;
                const hanyaSatu = daftarKadus.length === 1;

                return (
                  <div key={pejabat.id} className="relative flex px-2 pt-6">
                    {!hanyaSatu && !apakahPertama && (
                      <div
                        aria-hidden="true"
                        className="absolute top-0 right-1/2 left-0 h-0.5 bg-border-strong"
                      />
                    )}
                    {!hanyaSatu && !apakahTerakhir && (
                      <div
                        aria-hidden="true"
                        className="absolute top-0 right-0 left-1/2 h-0.5 bg-border-strong"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 h-6 w-0.5 -translate-x-1/2 bg-border-strong"
                    />
                    <KotakPejabat
                      pejabat={pejabat}
                      onPilih={setPejabatDipilih}
                    />
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* =========================================================
          TAMPILAN HP & TABLET (< 1024px) - Pohon Vertikal Berjenjang
         ========================================================= */}
      <div
        className="rounded-md border border-border-subtle bg-surface p-4 sm:p-6 lg:hidden"
        aria-label="Bagan berjenjang Pemerintah Desa Tanjungsari"
      >
        {/* Pimpinan Utama */}
        <div>
          <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-content-muted uppercase">
            Pimpinan Pemerintah Desa
          </p>
          <KotakPejabat
            pejabat={kepalaDesa}
            utama
            onPilih={setPejabatDipilih}
          />
        </div>

        {/* Batang Pohon Vertikal */}
        <div className="ml-4 space-y-6 border-l-2 border-border-strong pt-6 pl-4 sm:ml-6 sm:pl-6">
          {/* Cabang 1: Sekretaris Desa & Jajaran Kaur */}
          {(sekretarisDesa || daftarKaur.length > 0) && (
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-2.5 -left-4 h-0.5 w-2.5 bg-border-strong sm:-left-6 sm:w-4"
              />
              <p className="kicker-editorial mb-2.5">Unsur Sekretariat Desa</p>

              {sekretarisDesa && (
                <KotakPejabat
                  pejabat={sekretarisDesa}
                  onPilih={setPejabatDipilih}
                />
              )}

              {daftarKaur.length > 0 && (
                <div className="ml-3 space-y-3 border-l-2 border-border-subtle pt-3 pl-3.5 sm:ml-5 sm:pl-5">
                  {daftarKaur.map((pejabat) => (
                    <div key={pejabat.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-7 -left-3.5 h-0.5 w-2.5 bg-border-subtle sm:-left-5 sm:w-3.5"
                      />
                      <KotakPejabat
                        pejabat={pejabat}
                        onPilih={setPejabatDipilih}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cabang 2: Pelaksana Teknis (Kasi) */}
          {daftarKasiLengkap.length > 0 && (
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-2.5 -left-4 h-0.5 w-2.5 bg-border-strong sm:-left-6 sm:w-4"
              />
              <p className="kicker-editorial mb-2.5">
                Unsur Pelaksana Teknis (Kasi)
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {daftarKasiLengkap.map((pejabat) => (
                  <KotakPejabat
                    key={pejabat.id}
                    pejabat={pejabat}
                    onPilih={setPejabatDipilih}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Cabang 3: Pelaksana Kewilayahan (Kepala Dusun) */}
          {daftarKadus.length > 0 && (
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-2.5 -left-4 h-0.5 w-2.5 bg-border-strong sm:-left-6 sm:w-4"
              />
              <p className="kicker-editorial mb-2.5">
                Unsur Pelaksana Kewilayahan (Kepala Dusun)
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {daftarKadus.map((pejabat) => (
                  <KotakPejabat
                    key={pejabat.id}
                    pejabat={pejabat}
                    onPilih={setPejabatDipilih}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail Perangkat Desa */}
      <ModalDetail
        terbuka={pejabatDipilih !== null}
        onTutup={() => setPejabatDipilih(null)}
        kicker={
          pejabatDipilih
            ? ambilLabelKategoriJabatan(pejabatDipilih.kategori_jabatan)
            : undefined
        }
        judul={pejabatDipilih?.jabatan ?? ''}
        subjudul="Pemerintah Desa Tanjungsari, Kec. Sukaresik"
      >
        {pejabatDipilih && (
          <div className="space-y-6">
            {/* Identitas Pejabat */}
            <div className="flex flex-col gap-4 rounded-md border border-border-subtle bg-surface-subtle p-4 sm:flex-row sm:items-center sm:p-5">
              {pejabatDipilih.foto_url ? (
                <img
                  src={pejabatDipilih.foto_url}
                  alt={`Foto ${pejabatDipilih.nama}, ${pejabatDipilih.jabatan}`}
                  width={72}
                  height={72}
                  className="h-16 w-16 shrink-0 rounded border border-border-subtle object-cover sm:h-18 sm:w-18"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="font-editorial flex h-16 w-16 shrink-0 items-center justify-center rounded border border-primary bg-primary text-xl font-bold tracking-wide text-primary-foreground sm:h-18 sm:w-18"
                >
                  {ambilInisialPerangkat(
                    pejabatDipilih.nama,
                    pejabatDipilih.jabatan,
                  )}
                </div>
              )}

              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-bold tracking-wider text-primary-text uppercase">
                  Nama Pejabat
                </p>
                <p className="break-words text-lg font-bold leading-snug text-content">
                  {pejabatDipilih.nama}
                </p>
                <p className="flex items-center gap-2 text-sm text-content-muted">
                  <FontAwesomeIcon
                    icon={faCalendarCheck}
                    className="h-3.5 w-3.5 shrink-0 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>Masa jabatan: {pejabatDipilih.masa_jabatan}</span>
                </p>
              </div>
            </div>

            {/* Rincian Tupoksi */}
            <div>
              <h3 className="flex items-center gap-2 font-sans text-base font-bold text-content">
                <FontAwesomeIcon
                  icon={faClipboardCheck}
                  className="h-4 w-4 text-primary-text"
                  aria-hidden="true"
                />
                <span>Tugas Pokok dan Fungsi Pelayanan (Tupoksi)</span>
              </h3>

              {pejabatDipilih.tupoksi.length === 0 ? (
                <p className="mt-3 text-sm text-content-muted">
                  Rincian tugas pokok untuk jabatan ini belum tersedia.
                </p>
              ) : (
                <ol className="mt-3 divide-y divide-border-subtle border-t border-border-subtle">
                  {pejabatDipilih.tupoksi.map((butir, indeks) => (
                    <li
                      key={indeks}
                      className="flex items-start gap-3.5 py-3 text-sm leading-relaxed text-content sm:text-base"
                    >
                      <span className="font-editorial pt-0.5 text-sm font-bold text-primary-text">
                        0{indeks + 1}
                      </span>
                      <span className="min-w-0 text-content-muted">
                        {butir}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}
      </ModalDetail>
    </div>
  );
}
