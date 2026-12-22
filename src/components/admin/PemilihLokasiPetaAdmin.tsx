import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCrosshairs, faLocationDot } from '@fortawesome/free-solid-svg-icons';
import type { KategoriTitikPeta } from '../../lib/types';
import {
  ambilInfoKategoriPeta,
  bacaDataWilayahStatis,
  buatHtmlSvgPinKategori,
} from '../../lib/peta';

function buatIkonPinKategori(kategori: KategoriTitikPeta): L.DivIcon {
  return L.divIcon({
    html: buatHtmlSvgPinKategori(kategori),
    className: 'pin-peta-desa',
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    popupAnchor: [0, -38],
  });
}

interface TitikReferensiRingkas {
  id: number;
  nama: string;
  kategori: KategoriTitikPeta;
  lat: number;
  lng: number;
}

interface PemilihLokasiPetaAdminProps {
  lat: number;
  lng: number;
  kategori: KategoriTitikPeta;
  idSedangDiedit: number | null;
  titikLain: TitikReferensiRingkas[];
  onChangeKoordinat: (latBaru: number, lngBaru: number) => void;
}

function bulatkan6Desimal(nilai: number): number {
  return Math.round(nilai * 1_000_000) / 1_000_000;
}

export default function PemilihLokasiPetaAdmin({
  lat,
  lng,
  kategori,
  idSedangDiedit,
  titikLain,
  onChangeKoordinat,
}: PemilihLokasiPetaAdminProps) {
  const refKontainer = useRef<HTMLDivElement>(null);
  const refMap = useRef<L.Map | null>(null);
  const refPoligon = useRef<L.GeoJSON | null>(null);
  const refMarkerAktif = useRef<L.Marker | null>(null);
  const refGrupReferensi = useRef<L.LayerGroup | null>(null);
  const refCallback = useRef(onChangeKoordinat);
  refCallback.current = onChangeKoordinat;

  // Inisialisasi kanvas peta pemilih titik
  useEffect(() => {
    const elemen = refKontainer.current;
    if (!elemen || refMap.current) return;

    const wilayah = bacaDataWilayahStatis();
    const koordinatAwal: [number, number] =
      Number.isFinite(lat) && Number.isFinite(lng)
        ? [lat, lng]
        : wilayah.pusat_peta;

    const peta = L.map(elemen, {
      center: koordinatAwal,
      zoom: 15,
      scrollWheelZoom: true,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(peta);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(peta);

    const layerPoligon = L.geoJSON(
      wilayah.geojson_batas as unknown as GeoJSON.GeoJsonObject,
      {
        style: {
          color: '#1F5137',
          weight: 2.5,
          opacity: 0.9,
          dashArray: '7 5',
          fillColor: '#1F5137',
          fillOpacity: 0.09,
        },
      },
    ).addTo(peta);

    const grupReferensi = L.layerGroup().addTo(peta);

    const marker = L.marker(koordinatAwal, {
      draggable: true,
      icon: buatIkonPinKategori(kategori),
      zIndexOffset: 1000,
    }).addTo(peta);

    marker.on('dragend', () => {
      const posisi = marker.getLatLng();
      refCallback.current(
        bulatkan6Desimal(posisi.lat),
        bulatkan6Desimal(posisi.lng),
      );
    });

    peta.on('click', (ev: L.LeafletMouseEvent) => {
      marker.setLatLng(ev.latlng);
      refCallback.current(
        bulatkan6Desimal(ev.latlng.lat),
        bulatkan6Desimal(ev.latlng.lng),
      );
    });

    if (idSedangDiedit === null) {
      const bounds = layerPoligon.getBounds();
      if (bounds.isValid()) {
        peta.fitBounds(bounds, { padding: [24, 24] });
      }
    } else {
      peta.setView(koordinatAwal, 16);
    }

    refMap.current = peta;
    refPoligon.current = layerPoligon;
    refMarkerAktif.current = marker;
    refGrupReferensi.current = grupReferensi;

    const timer = window.setTimeout(() => peta.invalidateSize(), 160);

    return () => {
      window.clearTimeout(timer);
      peta.remove();
      refMap.current = null;
      refPoligon.current = null;
      refMarkerAktif.current = null;
      refGrupReferensi.current = null;
    };
    // Hanya inisialisasi satu kali saat komponen dipasang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Perbarui ikon pin aktif saat kategori berubah
  useEffect(() => {
    if (refMarkerAktif.current) {
      refMarkerAktif.current.setIcon(buatIkonPinKategori(kategori));
    }
  }, [kategori]);

  // Sinkronkan posisi pin apabila admin mengetik angka Latitude / Longitude manual
  useEffect(() => {
    const marker = refMarkerAktif.current;
    if (!marker || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const posisiLama = marker.getLatLng();
    if (
      Math.abs(posisiLama.lat - lat) > 0.000001 ||
      Math.abs(posisiLama.lng - lng) > 0.000001
    ) {
      marker.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  // Gambar titik-titik lain sebagai referensi kecil di latar
  useEffect(() => {
    const grup = refGrupReferensi.current;
    if (!grup) return;
    grup.clearLayers();

    for (const t of titikLain) {
      if (t.id === idSedangDiedit) continue;
      const info = ambilInfoKategoriPeta(t.kategori);
      L.circleMarker([t.lat, t.lng], {
        radius: 5,
        color: '#FFFFFF',
        weight: 1.5,
        fillColor: info.warnaPin,
        fillOpacity: 0.75,
      })
        .bindTooltip(t.nama, { direction: 'top' })
        .addTo(grup);
    }
  }, [titikLain, idSedangDiedit]);

  const pusatkanKeWilayahDesa = () => {
    const peta = refMap.current;
    const poligon = refPoligon.current;
    if (!peta || !poligon) return;
    const bounds = poligon.getBounds();
    if (bounds.isValid()) {
      peta.fitBounds(bounds, { padding: [24, 24] });
    }
  };

  const pindahkanPinKeTengahPeta = () => {
    const peta = refMap.current;
    const marker = refMarkerAktif.current;
    if (!peta || !marker) return;
    const tengah = peta.getCenter();
    marker.setLatLng(tengah);
    onChangeKoordinat(
      bulatkan6Desimal(tengah.lat),
      bulatkan6Desimal(tengah.lng),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-content">
          Pilih Titik Lokasi Secara Interaktif di Peta
        </p>
        <p className="text-xs text-content-muted">
          Klik pada peta atau geser pin untuk menentukan koordinat otomatis
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-border-strong bg-surface">
        <div className="relative isolate z-0">
          <div
            ref={refKontainer}
            role="region"
            aria-label="Peta pemilih koordinat lokasi desa"
            className="h-[320px] w-full cursor-crosshair bg-surface-subtle sm:h-[370px]"
          />

          <div className="pointer-events-none absolute top-3 left-3 z-[450] flex flex-wrap items-center gap-2 pr-3">
            <button
              type="button"
              onClick={pusatkanKeWilayahDesa}
              className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-surface/95 px-3 py-1 text-xs font-semibold text-content shadow-sm hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={faCrosshairs}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
              <span>Lihat Batas Desa</span>
            </button>

            <button
              type="button"
              onClick={pindahkanPinKeTengahPeta}
              className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-surface/95 px-3 py-1 text-xs font-semibold text-content shadow-sm hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={faLocationDot}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
              <span>Taruh Pin di Tengah Layar</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface-subtle px-3.5 py-2 text-xs text-content-muted">
          <span>
            Garis hijau putus-putus menandai batas wilayah Desa Tanjungsari.
          </span>
          <span className="font-semibold text-content">
            Pin aktif: {Number(lat).toFixed(6)}, {Number(lng).toFixed(6)}
          </span>
        </div>
      </div>
    </div>
  );
}
