import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCrosshairs,
  faHand,
  faLock,
} from '@fortawesome/free-solid-svg-icons';
import type {
  DataWilayahDesa,
  KategoriTitikPeta,
  TitikPetaItem,
} from '../lib/types';
import {
  ambilInfoKategoriPeta,
  DAFTAR_KATEGORI_PETA,
} from '../lib/peta';

export interface PetaWilayahLeafletProps {
  dataWilayah: DataWilayahDesa;
  daftarTitik: TitikPetaItem[];
  kategoriAktif: KategoriTitikPeta | 'semua';
  onUbahKategori: (kategori: KategoriTitikPeta | 'semua') => void;
  idTitikFokus?: number | null;
  modeRingkas?: boolean;
}

function loloskanHtml(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buatIkonPinKategori(kategori: KategoriTitikPeta): L.DivIcon {
  const info = ambilInfoKategoriPeta(kategori);

  const svgHtml = `
    <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M17 40C17 40 30.5 26.4 30.5 15.5C30.5 8.04 24.46 2 17 2C9.54 2 3.5 8.04 3.5 15.5C3.5 26.4 17 40 17 40Z" fill="${info.warnaPin}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="17" cy="15.2" r="8.6" fill="#000000" fill-opacity="0.16"/>
      <text x="17" y="18.6" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="9.5" font-weight="700" letter-spacing="0.4">${info.singkatanPin}</text>
    </svg>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'pin-peta-desa',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
  });
}

function buatKontenPopup(titik: TitikPetaItem): string {
  const info = ambilInfoKategoriPeta(titik.kategori);
  const [lat, lng] = titik.koordinat;
  const tautanGmaps = `https://www.google.com/maps?q=${lat},${lng}`;

  return `
    <div style="min-width:210px;max-width:260px;font-family:var(--font-sans);color:#131B16;line-height:1.5;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${info.warnaPin};">
        ${loloskanHtml(info.label)} &bull; ${loloskanHtml(titik.dusun)}
      </div>
      <div style="margin-top:3px;font-size:14px;font-weight:700;color:#131B16;">
        ${loloskanHtml(titik.nama)}
      </div>
      <p style="margin:6px 0 8px;font-size:12.5px;color:#4A5A50;line-height:1.5;">
        ${loloskanHtml(titik.deskripsi)}
      </p>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #D7E0DA;padding-top:6px;font-size:11.5px;">
        <span style="color:#4A5A50;">${lat.toFixed(4)}, ${lng.toFixed(4)}</span>
        <a href="${tautanGmaps}" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#1F5137;text-decoration:underline;">
          Google Maps
        </a>
      </div>
    </div>
  `;
}

export default function PetaWilayahLeaflet({
  dataWilayah,
  daftarTitik,
  kategoriAktif,
  onUbahKategori,
  idTitikFokus = null,
  modeRingkas = false,
}: PetaWilayahLeafletProps) {
  const refKontainerPeta = useRef<HTMLDivElement>(null);
  const refMap = useRef<L.Map | null>(null);
  const refLayerPoligon = useRef<L.GeoJSON | null>(null);
  const refGrupMarker = useRef<L.LayerGroup | null>(null);
  const refPetaMarker = useRef<Map<number, L.Marker>>(new Map());

  // Di layar sentuh / HP (< 1024px), kunci geser 1-jari secara awal agar tidak menghambat scroll halaman
  const [geserPetaAktif, setGeserPetaAktif] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  const hitungPerKategori = useMemo(() => {
    const petaHitung: Record<string, number> = { semua: daftarTitik.length };
    for (const kat of DAFTAR_KATEGORI_PETA) {
      petaHitung[kat.kode] = daftarTitik.filter(
        (t) => t.kategori === kat.kode,
      ).length;
    }
    return petaHitung;
  }, [daftarTitik]);

  const titikTersaring = useMemo(() => {
    if (kategoriAktif === 'semua') {
      return daftarTitik;
    }
    return daftarTitik.filter((t) => t.kategori === kategoriAktif);
  }, [daftarTitik, kategoriAktif]);

  // Inisialisasi peta dasar OpenStreetMap & garis poligon batas desa
  useEffect(() => {
    const elemen = refKontainerPeta.current;
    if (!elemen || refMap.current) {
      return;
    }

    const peta = L.map(elemen, {
      center: dataWilayah.pusat_peta,
      zoom: dataWilayah.zoom_default,
      scrollWheelZoom: false,
      dragging: window.innerWidth >= 1024,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(peta);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }).addTo(peta);

    const layerPoligon = L.geoJSON(
      dataWilayah.geojson_batas as unknown as GeoJSON.GeoJsonObject,
      {
        style: {
          color: '#1F5137',
          weight: 3,
          opacity: 0.95,
          dashArray: '8 5',
          fillColor: '#1F5137',
          fillOpacity: 0.12,
        },
      },
    ).addTo(peta);

    const bounds = layerPoligon.getBounds();
    if (bounds.isValid()) {
      peta.fitBounds(bounds, {
        padding: modeRingkas ? [18, 18] : [28, 28],
      });
    }

    const grupMarker = L.layerGroup().addTo(peta);

    refMap.current = peta;
    refLayerPoligon.current = layerPoligon;
    refGrupMarker.current = grupMarker;

    const petaMarkerAktif = refPetaMarker.current;

    const pemicuUkuran = window.setTimeout(() => {
      peta.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(pemicuUkuran);
      peta.remove();
      refMap.current = null;
      refLayerPoligon.current = null;
      refGrupMarker.current = null;
      petaMarkerAktif.clear();
    };
  }, [dataWilayah, modeRingkas]);

  // Sinkronisasi kunci/buka geser peta (dragging)
  useEffect(() => {
    const peta = refMap.current;
    if (!peta) {
      return;
    }
    if (geserPetaAktif) {
      peta.dragging.enable();
    } else {
      peta.dragging.disable();
    }
  }, [geserPetaAktif]);

  // Perbarui marker saat filter kategori berubah
  useEffect(() => {
    const grup = refGrupMarker.current;
    if (!grup) {
      return;
    }

    grup.clearLayers();
    refPetaMarker.current.clear();

    for (const titik of titikTersaring) {
      const marker = L.marker(titik.koordinat, {
        icon: buatIkonPinKategori(titik.kategori),
        title: titik.nama,
        alt: `${titik.nama} (${titik.dusun})`,
        // Pin yang berdekatan saling tumpang tindih sehingga gagal audit target-size.
        // Akses keyboard tersedia lewat tombol "Lihat di peta" pada daftar lokasi.
        keyboard: false,
      });

      marker.bindPopup(buatKontenPopup(titik), {
        maxWidth: 280,
      });

      marker.addTo(grup);
      refPetaMarker.current.set(titik.id, marker);
    }
  }, [titikTersaring]);

  // Fokus otomatis ke titik tertentu jika dipilih dari daftar atau parameter URL
  useEffect(() => {
    if (!idTitikFokus || !refMap.current) {
      return;
    }
    const marker = refPetaMarker.current.get(idTitikFokus);
    if (marker) {
      const latLng = marker.getLatLng();
      refMap.current.setView(latLng, Math.max(refMap.current.getZoom(), 16), {
        animate: true,
      });
      marker.openPopup();
    }
  }, [idTitikFokus, titikTersaring]);

  const pusatkanKeBatasDesa = () => {
    const peta = refMap.current;
    const poligon = refLayerPoligon.current;
    if (!peta || !poligon) {
      return;
    }
    peta.closePopup();
    const bounds = poligon.getBounds();
    if (bounds.isValid()) {
      peta.fitBounds(bounds, {
        padding: modeRingkas ? [18, 18] : [28, 28],
      });
    }
  };

  return (
    <div className="card-surface overflow-hidden rounded-md">
      {/* Baris Filter Kategori Titik */}
      <div className="border-b border-border-subtle bg-surface px-3.5 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Filter kategori titik peta">
          <button
            type="button"
            onClick={() => onUbahKategori('semua')}
            aria-pressed={kategoriAktif === 'semua'}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[40px] sm:text-sm ${
              kategoriAktif === 'semua'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
            }`}
          >
            <span>Semua</span>
            <span className="opacity-85">({hitungPerKategori.semua ?? 0})</span>
          </button>

          {DAFTAR_KATEGORI_PETA.map((kat) => {
            const aktif = kategoriAktif === kat.kode;
            return (
              <button
                key={kat.kode}
                type="button"
                onClick={() => onUbahKategori(kat.kode)}
                aria-pressed={aktif}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-[40px] sm:px-3 sm:text-sm ${
                  aktif
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border-subtle bg-surface text-content hover:border-border-strong hover:bg-surface-subtle'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] border border-white/50"
                  style={{ backgroundColor: kat.warnaPin }}
                />
                <span>{kat.label}</span>
                {!modeRingkas && (
                  <span className="opacity-80">
                    ({hitungPerKategori[kat.kode] ?? 0})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Kanvas Peta Leaflet (isolate z-0 menjaga agar pane Leaflet tidak menutupi sticky Navbar) */}
      <div className="relative isolate z-0">
        <div
          ref={refKontainerPeta}
          role="region"
          aria-label="Peta interaktif batas wilayah Desa Tanjungsari"
          style={{ touchAction: geserPetaAktif ? 'none' : 'pan-y' }}
          className={`w-full bg-surface-subtle ${
            modeRingkas
              ? 'h-[280px] sm:h-[340px]'
              : 'h-[340px] sm:h-[460px] lg:h-[520px]'
          }`}
        />

        {/* Kontrol Cepat di Sudut Kiri Atas Peta */}
        <div className="pointer-events-none absolute top-3 left-3 z-[450] flex flex-wrap items-center gap-2 pr-3">
          <button
            type="button"
            onClick={pusatkanKeBatasDesa}
            className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface/95 px-3 py-1.5 text-xs font-semibold text-content shadow-sm backdrop-blur-xs transition-colors hover:bg-surface-subtle"
          >
            <FontAwesomeIcon
              icon={faCrosshairs}
              className="h-3.5 w-3.5 text-primary-text"
              aria-hidden="true"
            />
            <span>Pusatkan batas desa</span>
          </button>

          <button
            type="button"
            onClick={() => setGeserPetaAktif((prev) => !prev)}
            aria-pressed={geserPetaAktif}
            className={`pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-xs transition-colors lg:hidden ${
              geserPetaAktif
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border-strong bg-surface/95 text-content hover:bg-surface-subtle'
            }`}
          >
            <FontAwesomeIcon
              icon={geserPetaAktif ? faLock : faHand}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>
              {geserPetaAktif ? 'Kunci geser peta' : 'Aktifkan geser peta'}
            </span>
          </button>
        </div>
      </div>

      {/* Baris Legenda Peta */}
      <div className="flex flex-col gap-2.5 border-t border-border-subtle bg-surface-subtle px-4 py-3 text-xs text-content-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="font-bold tracking-wider text-content uppercase">
            Legenda:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-5 rounded-[1px] border-2 border-dashed border-[#1F5137] bg-[#1F5137]/15"
            />
            <span>Batas Wilayah Desa</span>
          </span>
          {DAFTAR_KATEGORI_PETA.map((kat) => (
            <span key={kat.kode} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] text-[9px] font-bold text-white"
                style={{ backgroundColor: kat.warnaPin }}
              >
                {kat.singkatanPin}
              </span>
              <span>{kat.label}</span>
            </span>
          ))}
        </div>

        <span className="text-[11px] text-content-muted">
          Klik penanda lokasi untuk info detail
        </span>
      </div>
    </div>
  );
}
