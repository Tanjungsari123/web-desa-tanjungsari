import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarCheck,
  faChevronDown,
  faChevronRight,
  faChevronUp,
  faClipboardCheck,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faMaximize,
  faPenToSquare,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type { PerangkatDesaItem } from '../lib/types';
import {
  bangunPohonPerangkat,
  type SimpulPohonPerangkat,
} from '../lib/pohonPerangkat';
import {
  ambilInisialPerangkat,
  ambilLabelKategoriJabatan,
} from '../lib/profil';
import ModalDetail from './ModalDetail';

interface BaganPerangkatDesaProps {
  daftarPerangkat: PerangkatDesaItem[];
  modeAdmin?: boolean;
  onKlikNodeAdmin?: (pejabat: PerangkatDesaItem) => void;
  onTambahCabang?: (induk: PerangkatDesaItem) => void;
  onTambahAkar?: () => void;
  onHapusNode?: (pejabat: PerangkatDesaItem) => void;
}

interface KartuNodeProps {
  pejabat: PerangkatDesaItem;
  utama?: boolean;
  modeAdmin: boolean;
  ringkas?: boolean;
  onPilih: (pejabat: PerangkatDesaItem) => void;
  onTambahCabang?: (induk: PerangkatDesaItem) => void;
  onHapusNode?: (pejabat: PerangkatDesaItem) => void;
}

function KartuNode({
  pejabat,
  utama = false,
  modeAdmin,
  ringkas = false,
  onPilih,
  onTambahCabang,
  onHapusNode,
}: KartuNodeProps) {
  const inisial = ambilInisialPerangkat(pejabat.nama, pejabat.jabatan);

  return (
    <div
      className={`card-surface overflow-hidden rounded-md transition-colors ${
        ringkas ? 'w-[228px]' : 'w-full'
      } ${
        utama
          ? 'border-t-[3px] border-t-primary'
          : 'border-l-[3px] border-l-primary'
      } ${modeAdmin ? 'hover:border-primary/70' : ''}`}
    >
      <button
        type="button"
        onClick={() => onPilih(pejabat)}
        aria-haspopup="dialog"
        className={`group flex w-full items-center gap-3 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
          ringkas ? 'p-3' : 'p-3.5 sm:p-4'
        }`}
      >
        {pejabat.foto_url ? (
          <img
            src={pejabat.foto_url}
            alt={`Foto ${pejabat.nama}, ${pejabat.jabatan}`}
            width={48}
            height={48}
            loading="lazy"
            className="h-10 w-10 shrink-0 rounded border border-border-subtle object-cover sm:h-11 sm:w-11"
          />
        ) : (
          <div
            aria-hidden="true"
            className={`font-editorial flex h-10 w-10 shrink-0 items-center justify-center rounded border text-xs font-bold tracking-wide sm:h-11 sm:w-11 sm:text-sm ${
              utama
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-subtle bg-surface-subtle text-primary-text'
            }`}
          >
            {inisial}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[11px] font-bold leading-tight tracking-wider text-primary-text uppercase">
            {pejabat.jabatan}
          </p>
          <p className="mt-0.5 line-clamp-2 break-words font-sans text-xs font-bold leading-snug text-content transition-colors group-hover:text-primary-text sm:text-sm">
            {pejabat.nama}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 self-center items-center justify-center rounded border border-border-subtle bg-surface-subtle text-primary-text transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
        >
          <FontAwesomeIcon
            icon={modeAdmin ? faPenToSquare : faChevronRight}
            className="h-2.5 w-2.5"
          />
        </span>
      </button>

      {modeAdmin && (
        <div className="flex items-center divide-x divide-border-subtle border-t border-border-subtle bg-surface-subtle">
          <button
            type="button"
            onClick={() => onTambahCabang?.(pejabat)}
            aria-label={`Tambah cabang bawahan di bawah ${pejabat.jabatan}`}
            className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-primary-text transition-colors hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faPlus}
              className="h-2.5 w-2.5"
              aria-hidden="true"
            />
            <span>Cabang</span>
          </button>

          <button
            type="button"
            onClick={() => onHapusNode?.(pejabat)}
            aria-label={`Hapus ${pejabat.jabatan} (${pejabat.nama})`}
            className="inline-flex min-h-[34px] items-center justify-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-status-error-text transition-colors hover:bg-status-error-bg"
          >
            <FontAwesomeIcon
              icon={faTrash}
              className="h-2.5 w-2.5"
              aria-hidden="true"
            />
            <span>Hapus</span>
          </button>
        </div>
      )}
    </div>
  );
}

interface CabangPohonProps {
  simpul: SimpulPohonPerangkat;
  modeAdmin: boolean;
  idDilipat: Set<number>;
  onToggleLipat: (id: number) => void;
  onPilih: (pejabat: PerangkatDesaItem) => void;
  onTambahCabang?: (induk: PerangkatDesaItem) => void;
  onHapusNode?: (pejabat: PerangkatDesaItem) => void;
}

function CabangPohonDesktop({
  simpul,
  modeAdmin,
  idDilipat,
  onToggleLipat,
  onPilih,
  onTambahCabang,
  onHapusNode,
}: CabangPohonProps) {
  const punyaAnak = simpul.anak.length > 0;
  const sedangDilipat = idDilipat.has(simpul.data.id);

  return (
    <div className="flex flex-col items-center">
      <KartuNode
        pejabat={simpul.data}
        utama={simpul.kedalaman === 0}
        modeAdmin={modeAdmin}
        ringkas
        onPilih={onPilih}
        onTambahCabang={onTambahCabang}
        onHapusNode={onHapusNode}
      />

      {punyaAnak && (
        <>
          <div
            aria-hidden="true"
            className="h-3.5 w-0.5 bg-border-strong"
          />

          <button
            type="button"
            onClick={() => onToggleLipat(simpul.data.id)}
            aria-expanded={!sedangDilipat}
            aria-label={
              sedangDilipat
                ? `Buka ${simpul.anak.length} cabang di bawah ${simpul.data.jabatan}`
                : `Lipat ${simpul.anak.length} cabang di bawah ${simpul.data.jabatan}`
            }
            className="inline-flex min-h-[24px] items-center gap-1 rounded-full border border-border-strong bg-surface px-2 py-0.5 text-[11px] font-bold text-content-muted transition-colors hover:border-primary hover:bg-surface-subtle hover:text-primary-text"
          >
            <span>{simpul.anak.length}</span>
            <FontAwesomeIcon
              icon={sedangDilipat ? faChevronDown : faChevronUp}
              className="h-2.5 w-2.5"
              aria-hidden="true"
            />
          </button>

          {!sedangDilipat && (
            <>
              <div
                aria-hidden="true"
                className="h-3.5 w-0.5 bg-border-strong"
              />

              <div className="flex items-start justify-center">
                {simpul.anak.map((anak, indeks) => {
                  const apakahPertama = indeks === 0;
                  const apakahTerakhir = indeks === simpul.anak.length - 1;
                  const hanyaSatu = simpul.anak.length === 1;

                  return (
                    <div
                      key={anak.data.id}
                      className="relative flex flex-col items-center px-2.5 pt-6"
                    >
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

                      <CabangPohonDesktop
                        simpul={anak}
                        modeAdmin={modeAdmin}
                        idDilipat={idDilipat}
                        onToggleLipat={onToggleLipat}
                        onPilih={onPilih}
                        onTambahCabang={onTambahCabang}
                        onHapusNode={onHapusNode}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function CabangPohonMobile({
  simpul,
  modeAdmin,
  idDilipat,
  onToggleLipat,
  onPilih,
  onTambahCabang,
  onHapusNode,
}: CabangPohonProps) {
  const punyaAnak = simpul.anak.length > 0;
  const sedangDilipat = idDilipat.has(simpul.data.id);

  return (
    <div>
      <KartuNode
        pejabat={simpul.data}
        utama={simpul.kedalaman === 0}
        modeAdmin={modeAdmin}
        onPilih={onPilih}
        onTambahCabang={onTambahCabang}
        onHapusNode={onHapusNode}
      />

      {punyaAnak && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => onToggleLipat(simpul.data.id)}
            aria-expanded={!sedangDilipat}
            className="inline-flex min-h-[28px] items-center gap-1.5 rounded border border-border-subtle bg-surface-subtle px-2.5 py-0.5 text-[11px] font-semibold text-content-muted transition-colors hover:border-border-strong hover:text-primary-text"
          >
            <FontAwesomeIcon
              icon={sedangDilipat ? faChevronDown : faChevronUp}
              className="h-2.5 w-2.5 text-primary-text"
              aria-hidden="true"
            />
            <span>
              {sedangDilipat
                ? `Tampilkan ${simpul.anak.length} bawahan`
                : `Sembunyikan ${simpul.anak.length} bawahan`}
            </span>
          </button>

          {!sedangDilipat && (
            <div className="ml-4 space-y-3 border-l-2 border-border-strong pt-3 pl-4 sm:ml-6 sm:pl-5">
              {simpul.anak.map((anak) => (
                <div key={anak.data.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-7 -left-4 h-0.5 w-3 bg-border-strong sm:-left-5 sm:w-4"
                  />
                  <CabangPohonMobile
                    simpul={anak}
                    modeAdmin={modeAdmin}
                    idDilipat={idDilipat}
                    onToggleLipat={onToggleLipat}
                    onPilih={onPilih}
                    onTambahCabang={onTambahCabang}
                    onHapusNode={onHapusNode}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const SKALA_MIN = 0.5;
const SKALA_MAKS = 1.5;
const LANGKAH_SKALA = 0.1;

function batasiSkala(nilai: number): number {
  const terjepit = Math.min(SKALA_MAKS, Math.max(SKALA_MIN, nilai));
  return Math.round(terjepit * 100) / 100;
}

export default function BaganPerangkatDesa({
  daftarPerangkat,
  modeAdmin = false,
  onKlikNodeAdmin,
  onTambahCabang,
  onTambahAkar,
  onHapusNode,
}: BaganPerangkatDesaProps) {
  const [pejabatDipilih, setPejabatDipilih] =
    useState<PerangkatDesaItem | null>(null);
  const [idDilipat, setIdDilipat] = useState<Set<number>>(() => new Set());
  const [skala, setSkala] = useState(1);
  const [ukuranAsli, setUkuranAsli] = useState({ lebar: 0, tinggi: 0 });
  const [lebarViewport, setLebarViewport] = useState(0);
  const [sedangGeser, setSedangGeser] = useState(false);

  const refViewport = useRef<HTMLDivElement>(null);
  const refKontenAsli = useRef<HTMLDivElement>(null);
  const refDataGeser = useRef({
    aktif: false,
    awalX: 0,
    awalY: 0,
    scrollAwalX: 0,
    scrollAwalY: 0,
  });

  const daftarAkar = useMemo(
    () => bangunPohonPerangkat(daftarPerangkat),
    [daftarPerangkat],
  );

  // Ukur dimensi alami konten (tidak terpengaruh transform: scale) dan lebar viewport
  useEffect(() => {
    const elKonten = refKontenAsli.current;
    const elViewport = refViewport.current;
    if (!elKonten || !elViewport) {
      return;
    }

    const perbaruiUkuran = () => {
      setUkuranAsli({
        lebar: elKonten.offsetWidth,
        tinggi: elKonten.offsetHeight,
      });
      setLebarViewport(elViewport.clientWidth);
    };

    perbaruiUkuran();

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const pengamat = new ResizeObserver(perbaruiUkuran);
    pengamat.observe(elKonten);
    pengamat.observe(elViewport);
    return () => pengamat.disconnect();
  }, [daftarAkar, idDilipat]);

  // Zoom dengan Ctrl/Cmd + Scroll di atas kanvas bagan
  useEffect(() => {
    const elViewport = refViewport.current;
    if (!elViewport) {
      return;
    }

    const tanganiWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      const arah = event.deltaY < 0 ? LANGKAH_SKALA : -LANGKAH_SKALA;
      setSkala((lama) => batasiSkala(lama + arah));
    };

    elViewport.addEventListener('wheel', tanganiWheel, { passive: false });
    return () => elViewport.removeEventListener('wheel', tanganiWheel);
  }, [daftarAkar.length]);

  // Listener global selama menggeser (drag-to-pan) kanvas
  useEffect(() => {
    if (!sedangGeser) {
      return;
    }

    const tanganiGerak = (event: MouseEvent) => {
      if (!refDataGeser.current.aktif || !refViewport.current) {
        return;
      }
      const dx = event.clientX - refDataGeser.current.awalX;
      const dy = event.clientY - refDataGeser.current.awalY;
      refViewport.current.scrollLeft = refDataGeser.current.scrollAwalX - dx;
      refViewport.current.scrollTop = refDataGeser.current.scrollAwalY - dy;
    };

    const tanganiLepas = () => {
      refDataGeser.current.aktif = false;
      setSedangGeser(false);
    };

    window.addEventListener('mousemove', tanganiGerak);
    window.addEventListener('mouseup', tanganiLepas);
    return () => {
      window.removeEventListener('mousemove', tanganiGerak);
      window.removeEventListener('mouseup', tanganiLepas);
    };
  }, [sedangGeser]);

  const ubahSkala = (nilaiBaru: number) => {
    setSkala(batasiSkala(nilaiBaru));
  };

  const pasKeLayar = () => {
    const elViewport = refViewport.current;
    const elKonten = refKontenAsli.current;
    if (!elViewport || !elKonten || elKonten.offsetWidth <= 0 || elViewport.clientWidth <= 0) {
      return;
    }
    const rasio = (elViewport.clientWidth - 16) / elKonten.offsetWidth;
    const skalaPas = Math.min(
      1,
      Math.max(SKALA_MIN, Math.floor(rasio * 100) / 100),
    );
    setSkala(skalaPas);
    elViewport.scrollLeft = 0;
  };

  const tanganiMulaiGeser = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) {
      return;
    }
    const elViewport = refViewport.current;
    if (!elViewport) {
      return;
    }
    const bisaGeserKanvas =
      elViewport.scrollWidth > elViewport.clientWidth ||
      elViewport.scrollHeight > elViewport.clientHeight;
    if (!bisaGeserKanvas) {
      return;
    }

    refDataGeser.current = {
      aktif: true,
      awalX: event.clientX,
      awalY: event.clientY,
      scrollAwalX: elViewport.scrollLeft,
      scrollAwalY: elViewport.scrollTop,
    };
    setSedangGeser(true);
  };

  const bisaGeser =
    ukuranAsli.lebar > 0 &&
    lebarViewport > 0 &&
    ukuranAsli.lebar * skala > lebarViewport;

  const semuaIdBercabang = useMemo(() => {
    const kumpul: number[] = [];
    const telusuri = (simpul: SimpulPohonPerangkat) => {
      if (simpul.anak.length > 0) {
        kumpul.push(simpul.data.id);
        for (const anak of simpul.anak) {
          telusuri(anak);
        }
      }
    };
    for (const akar of daftarAkar) {
      telusuri(akar);
    }
    return kumpul;
  }, [daftarAkar]);

  const adaYangDilipat = semuaIdBercabang.some((id) => idDilipat.has(id));

  const toggleLipat = (id: number) => {
    setIdDilipat((lama) => {
      const baru = new Set(lama);
      if (baru.has(id)) {
        baru.delete(id);
      } else {
        baru.add(id);
      }
      return baru;
    });
  };

  const toggleSemuaCabang = () => {
    if (adaYangDilipat) {
      setIdDilipat(new Set());
    } else {
      setIdDilipat(new Set(semuaIdBercabang));
    }
  };

  const tanganiPilihNode = (pejabat: PerangkatDesaItem) => {
    if (modeAdmin) {
      onKlikNodeAdmin?.(pejabat);
    } else {
      setPejabatDipilih(pejabat);
    }
  };

  if (daftarAkar.length === 0) {
    if (!modeAdmin) {
      return null;
    }

    return (
      <div className="card-surface flex flex-col items-center justify-center rounded-md border-dashed px-6 py-12 text-center">
        <p className="text-base font-bold text-content">
          Belum Ada Struktur Perangkat Desa
        </p>
        <p className="mt-1 max-w-md text-sm text-content-muted">
          Mulai susun bagan organisasi dengan menambahkan simpul akar utama
          (misalnya Kepala Desa).
        </p>
        {onTambahAkar && (
          <button
            type="button"
            onClick={onTambahAkar}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <FontAwesomeIcon
              icon={faPlus}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Tambah Akar Pertama</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Bilah Kontrol Bagan (Aksi Admin, Lipat/Buka Cabang, & Kontrol Zoom Desktop) */}
      <div
        className={`flex-wrap items-center gap-2.5 ${
          modeAdmin
            ? 'card-surface flex justify-between rounded-md px-4 py-3'
            : semuaIdBercabang.length > 0
              ? 'flex justify-end'
              : 'hidden lg:flex lg:justify-end'
        }`}
      >
        {modeAdmin && (
          <div className="flex flex-wrap items-center gap-2.5">
            {onTambahAkar && (
              <button
                type="button"
                onClick={onTambahAkar}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
              >
                <FontAwesomeIcon
                  icon={faPlus}
                  className="h-3 w-3"
                  aria-hidden="true"
                />
                <span>Tambah Akar</span>
              </button>
            )}
            <p className="text-xs text-content-muted">
              Klik kotak pejabat untuk mengedit, tekan{' '}
              <strong className="font-semibold text-content">+ Cabang</strong>{' '}
              untuk menambah bawahan langsung.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {/* Kontrol Zoom khusus kanvas Desktop */}
          <div
            role="group"
            aria-label="Kontrol perbesaran bagan pohon"
            className="hidden lg:inline-flex items-center gap-1 rounded border border-border-strong bg-surface p-0.5"
          >
            <button
              type="button"
              onClick={() => ubahSkala(skala - LANGKAH_SKALA)}
              disabled={skala <= SKALA_MIN}
              aria-label="Perkecil bagan"
              title="Perkecil bagan (Zoom Out)"
              className="inline-flex h-[30px] w-[30px] items-center justify-center rounded text-content transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FontAwesomeIcon
                icon={faMagnifyingGlassMinus}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => ubahSkala(1)}
              title="Reset zoom ke 100%"
              aria-label={`Skala bagan saat ini ${Math.round(skala * 100)} persen. Klik untuk reset ke 100 persen.`}
              className="inline-flex h-[30px] min-w-[48px] items-center justify-center rounded px-1.5 text-xs font-bold tabular-nums text-content transition-colors hover:bg-surface-subtle"
            >
              {Math.round(skala * 100)}%
            </button>

            <button
              type="button"
              onClick={() => ubahSkala(skala + LANGKAH_SKALA)}
              disabled={skala >= SKALA_MAKS}
              aria-label="Perbesar bagan"
              title="Perbesar bagan (Zoom In)"
              className="inline-flex h-[30px] w-[30px] items-center justify-center rounded text-content transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FontAwesomeIcon
                icon={faMagnifyingGlassPlus}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
            </button>

            <span
              aria-hidden="true"
              className="mx-0.5 h-4 w-px bg-border-subtle"
            />

            <button
              type="button"
              onClick={pasKeLayar}
              title="Sesuaikan ukuran bagan agar muat penuh di layar"
              className="inline-flex h-[30px] items-center gap-1.5 rounded px-2 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={faMaximize}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
              <span>Pas Layar</span>
            </button>
          </div>

          {semuaIdBercabang.length > 0 && (
            <button
              type="button"
              onClick={toggleSemuaCabang}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={adaYangDilipat ? faChevronDown : faChevronUp}
                className="h-2.5 w-2.5 text-primary-text"
                aria-hidden="true"
              />
              <span>
                {adaYangDilipat ? 'Buka Semua Cabang' : 'Lipat Semua Cabang'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================================
          TAMPILAN DESKTOP (lg: >= 1024px) - Bagan Pohon Rekursif
         ========================================================= */}
      <div
        className="bg-pattern-topo hidden rounded-md border border-border-subtle bg-surface p-6 lg:block xl:p-8"
        aria-label="Bagan organisasi Pemerintah Desa Tanjungsari"
      >
        <div
          ref={refViewport}
          onMouseDown={tanganiMulaiGeser}
          className={`overflow-x-auto pb-4 ${
            sedangGeser
              ? 'cursor-grabbing select-none'
              : bisaGeser
                ? 'cursor-grab'
                : ''
          }`}
        >
          <div
            className="relative mx-auto"
            style={
              ukuranAsli.lebar > 0 && ukuranAsli.tinggi > 0
                ? {
                    width: Math.ceil(ukuranAsli.lebar * skala),
                    height: Math.ceil(ukuranAsli.tinggi * skala),
                  }
                : undefined
            }
          >
            <div
              ref={refKontenAsli}
              className="inline-flex min-w-max items-start justify-center gap-10 px-2 py-2 transition-transform duration-150"
              style={{
                transform: `scale(${skala})`,
                transformOrigin: 'top left',
              }}
            >
              {daftarAkar.map((akar) => (
                <CabangPohonDesktop
                  key={akar.data.id}
                  simpul={akar}
                  modeAdmin={modeAdmin}
                  idDilipat={idDilipat}
                  onToggleLipat={toggleLipat}
                  onPilih={tanganiPilihNode}
                  onTambahCabang={onTambahCabang}
                  onHapusNode={onHapusNode}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="mt-1 text-right text-[11px] text-content-muted">
          Gunakan tombol Zoom, Pas Layar, <kbd className="font-semibold">Ctrl</kbd> + Scroll, atau seret area kosong kanvas untuk menggeser bagan.
        </p>
      </div>

      {/* =========================================================
          TAMPILAN HP & TABLET (< 1024px) - Pohon Vertikal Rekursif
         ========================================================= */}
      <div
        className="space-y-6 rounded-md border border-border-subtle bg-surface p-4 sm:p-6 lg:hidden"
        aria-label="Bagan berjenjang Pemerintah Desa Tanjungsari"
      >
        {daftarAkar.map((akar) => (
          <CabangPohonMobile
            key={akar.data.id}
            simpul={akar}
            modeAdmin={modeAdmin}
            idDilipat={idDilipat}
            onToggleLipat={toggleLipat}
            onPilih={tanganiPilihNode}
            onTambahCabang={onTambahCabang}
            onHapusNode={onHapusNode}
          />
        ))}
      </div>

      {/* Modal Detail Publik (hanya aktif saat !modeAdmin) */}
      {!modeAdmin && (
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
      )}
    </div>
  );
}
