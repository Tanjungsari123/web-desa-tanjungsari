import { useId, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faImage,
  faSpinner,
  faTrash,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import {
  hapusFotoLamaMediaDesa,
  terjemahkanGalatAdmin,
  unggahFotoMediaDesa,
  type FolderMediaDesa,
} from '../../lib/admin';

interface UnggahFotoAdminProps {
  label: string;
  folder: FolderMediaDesa;
  fotoUrl: string | null;
  onChange: (urlBaru: string | null) => void;
}

/**
 * Komponen pemilih & pengunggah foto dengan kompresi WebP otomatis di sisi klien,
 * pratinjau langsung, serta pembersihan file lama di bucket `media-desa`.
 */
export default function UnggahFotoAdmin({
  label,
  folder,
  fotoUrl,
  onChange,
}: UnggahFotoAdminProps) {
  const idInput = useId();
  const [mengunggah, setMengunggah] = useState(false);
  const [infoUkuran, setInfoUkuran] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  const tanganiPilihBerkas = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const berkas = event.target.files?.[0];
    event.target.value = '';
    if (!berkas) return;

    setMengunggah(true);
    setGalat(null);
    setInfoUkuran(null);

    try {
      const { urlPublik, ukuranKb } = await unggahFotoMediaDesa(
        folder,
        berkas,
        fotoUrl,
      );
      onChange(urlPublik);
      setInfoUkuran(
        `Foto berhasil dikompres ke WebP (${ukuranKb} KB) dan diunggah.`,
      );
    } catch (err) {
      setGalat(terjemahkanGalatAdmin(err));
    } finally {
      setMengunggah(false);
    }
  };

  const tanganiHapusFoto = async () => {
    if (!fotoUrl) return;
    setMengunggah(true);
    setGalat(null);
    try {
      await hapusFotoLamaMediaDesa(fotoUrl);
      onChange(null);
      setInfoUkuran('Foto dihapus.');
    } finally {
      setMengunggah(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <p className="text-sm font-bold text-content">{label}</p>

      <div className="flex flex-col gap-4 rounded-md border border-border-subtle bg-surface-subtle p-4 sm:flex-row sm:items-center">
        {/* Kotak Pratinjau */}
        <div className="flex h-28 w-40 shrink-0 items-center justify-center overflow-hidden rounded border border-border-subtle bg-surface">
          {fotoUrl ? (
            <img
              src={fotoUrl}
              alt="Pratinjau foto"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-xs text-content-muted">
              <FontAwesomeIcon
                icon={faImage}
                className="h-5 w-5"
                aria-hidden="true"
              />
              <span>Belum ada foto</span>
            </div>
          )}
        </div>

        {/* Tombol Pilih & Hapus */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={idInput}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-content transition-colors hover:bg-surface-muted sm:text-sm ${
                mengunggah ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <FontAwesomeIcon
                icon={mengunggah ? faSpinner : faUpload}
                className={`h-3.5 w-3.5 text-primary-text ${
                  mengunggah ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {mengunggah
                  ? 'Mengompres & mengunggah...'
                  : fotoUrl
                    ? 'Ganti Foto'
                    : 'Pilih Foto dari Perangkat'}
              </span>
            </label>
            <input
              id={idInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void tanganiPilihBerkas(e)}
              disabled={mengunggah}
              className="sr-only"
            />

            {fotoUrl && (
              <button
                type="button"
                onClick={() => void tanganiHapusFoto()}
                disabled={mengunggah}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-2 text-xs font-semibold text-status-error-text transition-opacity hover:opacity-90 disabled:opacity-50 sm:text-sm"
              >
                <FontAwesomeIcon
                  icon={faTrash}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <span>Hapus Foto</span>
              </button>
            )}
          </div>

          <p className="text-xs leading-relaxed text-content-muted">
            Format JPG, PNG, atau WebP. Foto otomatis diperkecil dan diubah ke
            WebP (maks. 2 MB) agar hemat penyimpanan desa.
          </p>

          {infoUkuran && (
            <p className="text-xs font-semibold text-status-success-text">
              {infoUkuran}
            </p>
          )}
          {galat && (
            <p role="alert" className="text-xs font-semibold text-status-error-text">
              {galat}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
