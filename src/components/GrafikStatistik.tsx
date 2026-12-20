import { useState } from 'react';
import type { StatistikGender } from '../lib/types';
import { hitungPersen } from '../lib/statistik';

export interface ButirDataGrafik {
  label: string;
  jumlah: number;
  subLabel?: string;
  keterangan?: string;
}

/* ============================================================================
 * 1. GRAFIK DONUT KOMPOSISI GENDER (SVG Murni + Interaktif Hover/Klik)
 * ========================================================================== */

interface GrafikDonutGenderProps {
  gender: StatistikGender;
  totalPenduduk: number;
}

export function GrafikDonutGender({
  gender,
  totalPenduduk,
}: GrafikDonutGenderProps) {
  const [fokusGender, setFokusGender] = useState<
    'laki_laki' | 'perempuan' | null
  >(null);

  const totalGender = gender.laki_laki + gender.perempuan;
  const pembagi = totalGender > 0 ? totalGender : Math.max(totalPenduduk, 1);

  const radius = 70;
  const keliling = 2 * Math.PI * radius;
  const jedaSegmen = gender.laki_laki > 0 && gender.perempuan > 0 ? 4 : 0;

  const porsiLaki = gender.laki_laki / pembagi;
  const porsiPerempuan = gender.perempuan / pembagi;

  const panjangBusurLaki = Math.max(0, porsiLaki * keliling - jedaSegmen);
  const panjangBusurPerempuan = Math.max(
    0,
    porsiPerempuan * keliling - jedaSegmen,
  );
  const offsetPerempuan = -(porsiLaki * keliling);

  const persenLaki = hitungPersen(gender.laki_laki, pembagi);
  const persenPerempuan = hitungPersen(gender.perempuan, pembagi);
  const selisih = Math.abs(gender.laki_laki - gender.perempuan);

  const toggleFokus = (target: 'laki_laki' | 'perempuan') => {
    setFokusGender((prev) => (prev === target ? null : target));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5 lg:flex-col xl:flex-row xl:gap-4">
        {/* Diagram Cincin / Donut SVG */}
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center sm:h-42 sm:w-42 xl:h-38 xl:w-38">
          <svg
            viewBox="0 0 188 188"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Diagram komposisi gender: Laki-laki ${gender.laki_laki.toLocaleString('id-ID')} jiwa (${persenLaki}), Perempuan ${gender.perempuan.toLocaleString('id-ID')} jiwa (${persenPerempuan})`}
          >
            {/* Lingkaran Dasar */}
            <circle
              cx="94"
              cy="94"
              r={radius}
              fill="none"
              stroke="var(--surface-muted)"
              strokeWidth="20"
            />

            {/* Busur Laki-laki (Hijau Sage Primer) */}
            {panjangBusurLaki > 0 && (
              <circle
                cx="94"
                cy="94"
                r={radius}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={fokusGender === 'laki_laki' ? 24 : 20}
                strokeDasharray={`${panjangBusurLaki} ${keliling}`}
                strokeDashoffset={0}
                opacity={fokusGender === 'perempuan' ? 0.42 : 1}
                onMouseEnter={() => setFokusGender('laki_laki')}
                onMouseLeave={() => setFokusGender(null)}
                onClick={() => toggleFokus('laki_laki')}
                className="cursor-pointer transition-all duration-200"
              />
            )}

            {/* Busur Perempuan (Terracotta Hangat) */}
            {panjangBusurPerempuan > 0 && (
              <circle
                cx="94"
                cy="94"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={fokusGender === 'perempuan' ? 24 : 20}
                strokeDasharray={`${panjangBusurPerempuan} ${keliling}`}
                strokeDashoffset={offsetPerempuan}
                opacity={fokusGender === 'laki_laki' ? 0.42 : 1}
                onMouseEnter={() => setFokusGender('perempuan')}
                onMouseLeave={() => setFokusGender(null)}
                onClick={() => toggleFokus('perempuan')}
                className="cursor-pointer transition-all duration-200"
              />
            )}
          </svg>

          {/* Label Tengah Donut */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            <span className="text-[10px] font-bold tracking-[0.12em] text-content-muted uppercase">
              {fokusGender === 'laki_laki'
                ? 'Laki-laki'
                : fokusGender === 'perempuan'
                  ? 'Perempuan'
                  : 'Total Warga'}
            </span>
            <span className="font-editorial mt-0.5 text-2xl font-bold leading-none text-content">
              {fokusGender === 'laki_laki'
                ? gender.laki_laki.toLocaleString('id-ID')
                : fokusGender === 'perempuan'
                  ? gender.perempuan.toLocaleString('id-ID')
                  : totalGender.toLocaleString('id-ID')}
            </span>
            <span className="mt-1 text-xs font-semibold text-primary-text">
              {fokusGender === 'laki_laki'
                ? persenLaki
                : fokusGender === 'perempuan'
                  ? persenPerempuan
                  : 'Jiwa'}
            </span>
          </div>
        </div>

        {/* Legenda Angka & Persentase Interaktif */}
        <div className="grid w-full min-w-0 flex-1 grid-cols-1 gap-2.5 lg:grid-cols-2 xl:grid-cols-1">
          <button
            type="button"
            onClick={() => toggleFokus('laki_laki')}
            onMouseEnter={() => setFokusGender('laki_laki')}
            onMouseLeave={() => setFokusGender(null)}
            aria-pressed={fokusGender === 'laki_laki'}
            className={`flex w-full items-center justify-between gap-2.5 rounded border px-3 py-2.5 text-left transition-colors ${
              fokusGender === 'laki_laki'
                ? 'border-primary bg-surface-subtle'
                : 'border-border-subtle bg-surface hover:border-border-strong'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-[2px] bg-primary"
              />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-content">
                  Laki-laki
                </span>
                <span className="block truncate text-xs text-content-muted">
                  {persenLaki} warga
                </span>
              </div>
            </div>
            <span className="font-editorial shrink-0 text-base font-bold text-content sm:text-lg xl:text-base">
              {gender.laki_laki.toLocaleString('id-ID')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleFokus('perempuan')}
            onMouseEnter={() => setFokusGender('perempuan')}
            onMouseLeave={() => setFokusGender(null)}
            aria-pressed={fokusGender === 'perempuan'}
            className={`flex w-full items-center justify-between gap-2.5 rounded border px-3 py-2.5 text-left transition-colors ${
              fokusGender === 'perempuan'
                ? 'border-accent bg-surface-subtle'
                : 'border-border-subtle bg-surface hover:border-border-strong'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-[2px] bg-accent"
              />
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold text-content">
                  Perempuan
                </span>
                <span className="block truncate text-xs text-content-muted">
                  {persenPerempuan} warga
                </span>
              </div>
            </div>
            <span className="font-editorial shrink-0 text-base font-bold text-content sm:text-lg xl:text-base">
              {gender.perempuan.toLocaleString('id-ID')}
            </span>
          </button>
        </div>
      </div>

      {/* Catatan Ringkasan */}
      <div className="rounded border border-border-subtle bg-surface-subtle px-3.5 py-2.5 text-xs text-content-muted">
        Selisih jumlah penduduk laki-laki dan perempuan sebesar{' '}
        <strong className="text-content">
          {selisih.toLocaleString('id-ID')} jiwa
        </strong>{' '}
        dari total {totalGender.toLocaleString('id-ID')} warga terdata.
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. GRAFIK BATANG VERTIKAL TERUKUR (Kelompok Usia & Sebaran per Dusun)
 * ========================================================================== */

interface GrafikBatangVertikalProps {
  data: ButirDataGrafik[];
  totalAcuan: number;
  satuan?: string;
}

export function GrafikBatangVertikal({
  data,
  totalAcuan,
  satuan = 'jiwa',
}: GrafikBatangVertikalProps) {
  const indeksTertinggi = data.reduce(
    (maksIdx, item, idx, arr) =>
      item.jumlah > (arr[maksIdx]?.jumlah ?? 0) ? idx : maksIdx,
    0,
  );

  const [indeksAktif, setIndeksAktif] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <p className="text-sm text-content-muted">Data grafik belum tersedia.</p>
    );
  }

  const nilaiMaks = Math.max(...data.map((d) => d.jumlah), 1);
  const indeksInfo = indeksAktif ?? indeksTertinggi;
  const itemInfo = data[indeksInfo] ?? data[0];

  return (
    <div className="space-y-4">
      {/* Area Plot Batang + Garis Grid Referensi */}
      <div className="relative pt-2">
        {/* Garis bantu horizontal 25%, 50%, 75% */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 bottom-11 flex flex-col justify-between"
        >
          <div className="border-t border-dashed border-border-subtle" />
          <div className="border-t border-dashed border-border-subtle" />
          <div className="border-t border-dashed border-border-subtle" />
          <div className="border-t border-border-strong/50" />
        </div>

        <div
          className="relative grid items-end gap-2 sm:gap-3.5"
          style={{
            gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          }}
        >
          {data.map((item, idx) => {
            const persenTotal = hitungPersen(item.jumlah, totalAcuan);
            const tinggiPersen = Math.max(
              10,
              Math.round((item.jumlah / nilaiMaks) * 100),
            );
            const sedangDisorot = indeksAktif === idx;
            const adalahTertinggi = idx === indeksTertinggi;

            // Skala gradasi Hijau Sage + 1 aksen Terracotta saat disorot
            const warnaIsi = sedangDisorot
              ? 'var(--accent)'
              : adalahTertinggi
                ? 'var(--primary)'
                : 'color-mix(in oklch, var(--primary) 64%, var(--surface))';

            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  setIndeksAktif((prev) => (prev === idx ? null : idx))
                }
                onMouseEnter={() => setIndeksAktif(idx)}
                onMouseLeave={() => setIndeksAktif(null)}
                aria-pressed={sedangDisorot}
                className="group flex flex-col items-center text-center focus:outline-none"
              >
                {/* Angka & Persentase di Atas Batang */}
                <div className="mb-1.5 leading-tight">
                  <span
                    className={`block text-xs font-bold sm:text-sm ${
                      sedangDisorot ? 'text-accent-text' : 'text-content'
                    }`}
                  >
                    {item.jumlah.toLocaleString('id-ID')}
                  </span>
                  <span className="block text-[10px] font-semibold text-content-muted sm:text-[11px]">
                    {persenTotal}
                  </span>
                </div>

                {/* Batang SVG Proporsional */}
                <div className="flex h-36 w-full items-end justify-center px-1 sm:h-44 sm:px-2">
                  <svg
                    viewBox="0 0 60 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="w-full max-w-[52px] overflow-visible transition-all duration-200"
                    style={{ height: `${tinggiPersen}%` }}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="60"
                      height="100"
                      rx="3"
                      fill={warnaIsi}
                      stroke={
                        sedangDisorot ? 'var(--accent)' : 'var(--primary)'
                      }
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>

                {/* Label Sumbu Bawah */}
                <div className="mt-2.5 min-h-[34px] w-full">
                  <span
                    className={`block truncate text-[11px] font-bold leading-snug sm:text-xs ${
                      sedangDisorot
                        ? 'text-accent-text'
                        : 'text-content group-hover:text-primary-text'
                    }`}
                  >
                    {item.label}
                  </span>
                  {item.subLabel && (
                    <span className="block truncate text-[10px] text-content-muted sm:text-[11px]">
                      {item.subLabel}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kotak Keterangan Interaktif (Menampilkan Rincian Batang Terpilih / Tertinggi) */}
      {itemInfo && (
        <div className="flex flex-col gap-1 rounded border border-border-subtle bg-surface-subtle px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="font-bold text-content">{itemInfo.label}:</span>{' '}
            <span className="font-semibold text-primary-text">
              {itemInfo.jumlah.toLocaleString('id-ID')} {satuan} (
              {hitungPersen(itemInfo.jumlah, totalAcuan)})
            </span>
            {itemInfo.keterangan && (
              <span className="text-content-muted">
                {' '}
                &bull; {itemInfo.keterangan}
              </span>
            )}
          </div>
          <span className="shrink-0 text-[11px] text-content-muted">
            {indeksAktif !== null ? 'Batang dipilih' : 'Kelompok terbesar'}
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. GRAFIK BATANG HORIZONTAL TERUKUR (Pendidikan & Pekerjaan Utama)
 * ========================================================================== */

interface GrafikBatangHorizontalProps {
  data: ButirDataGrafik[];
  totalAcuan: number;
  duaKolomDesktop?: boolean;
}

export function GrafikBatangHorizontal({
  data,
  totalAcuan,
  duaKolomDesktop = false,
}: GrafikBatangHorizontalProps) {
  const dataUrut = [...data].sort((a, b) => b.jumlah - a.jumlah);
  const [indeksAktif, setIndeksAktif] = useState<number | null>(null);

  if (dataUrut.length === 0) {
    return (
      <p className="text-sm text-content-muted">Data grafik belum tersedia.</p>
    );
  }

  const nilaiMaks = Math.max(...dataUrut.map((d) => d.jumlah), 1);
  const itemAktif = dataUrut[indeksAktif ?? 0];

  return (
    <div className="space-y-4">
      <div
        className={
          duaKolomDesktop
            ? 'grid grid-cols-1 gap-2.5 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-3'
            : 'space-y-2.5'
        }
      >
        {dataUrut.map((item, idx) => {
          const persenTotal = hitungPersen(item.jumlah, totalAcuan);
          const lebarPersen = Math.max(
            4,
            Math.round((item.jumlah / nilaiMaks) * 100),
          );
          const sedangDisorot = indeksAktif === idx;
          const adalahTeratas = idx === 0;

          // Skala gradasi Hijau Sage dari pekat ke lembut + Terracotta saat aktif
          const kadarSage = Math.max(48, 86 - idx * 7);
          const warnaBatang = sedangDisorot
            ? 'var(--accent)'
            : adalahTeratas
              ? 'var(--primary)'
              : `color-mix(in oklch, var(--primary) ${kadarSage}%, var(--surface))`;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() =>
                setIndeksAktif((prev) => (prev === idx ? null : idx))
              }
              onMouseEnter={() => setIndeksAktif(idx)}
              onMouseLeave={() => setIndeksAktif(null)}
              aria-pressed={sedangDisorot}
              className={`group block w-full rounded border p-3 text-left transition-colors ${
                sedangDisorot
                  ? 'border-accent bg-surface-subtle'
                  : 'border-border-subtle bg-surface hover:border-border-strong'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="font-editorial text-xs font-bold text-primary-text">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`truncate text-sm font-bold ${
                      sedangDisorot
                        ? 'text-accent-text'
                        : 'text-content group-hover:text-primary-text'
                    }`}
                  >
                    {item.label}
                  </span>
                </span>

                <span className="shrink-0 text-xs font-semibold text-content-muted sm:text-sm">
                  <strong className="font-bold text-content">
                    {item.jumlah.toLocaleString('id-ID')}
                  </strong>{' '}
                  ({persenTotal})
                </span>
              </div>

              {/* Batang Horizontal SVG Murni */}
              <svg
                viewBox="0 0 100 6"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mt-2 h-2.5 w-full overflow-hidden rounded-[2px]"
              >
                <rect
                  x="0"
                  y="0"
                  width="100"
                  height="6"
                  fill="var(--surface-muted)"
                />
                <rect
                  x="0"
                  y="0"
                  width={lebarPersen}
                  height="6"
                  fill={warnaBatang}
                />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Baris Rincian Keterangan Interaktif */}
      {itemAktif && (
        <div className="flex flex-col gap-1 rounded border border-border-subtle bg-surface-subtle px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <span className="font-bold text-content">{itemAktif.label}:</span>{' '}
            <span className="font-semibold text-primary-text">
              {itemAktif.jumlah.toLocaleString('id-ID')} jiwa (
              {hitungPersen(itemAktif.jumlah, totalAcuan)})
            </span>
            {itemAktif.keterangan && (
              <span className="text-content-muted">
                {' '}
                &bull; {itemAktif.keterangan}
              </span>
            )}
          </div>
          <span className="shrink-0 text-[11px] text-content-muted">
            {indeksAktif !== null ? 'Kategori dipilih' : 'Proporsi tertinggi'}
          </span>
        </div>
      )}
    </div>
  );
}
