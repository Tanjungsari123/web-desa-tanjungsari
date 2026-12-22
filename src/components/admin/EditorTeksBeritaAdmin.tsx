import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBold,
  faCheck,
  faEraser,
  faItalic,
  faLink,
  faListOl,
  faListUl,
  faQuoteLeft,
  faUnderline,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { sanitasiHtmlBerita } from '../../lib/formatBerita';

interface EditorTeksBeritaAdminProps {
  nilai: string;
  onChange: (htmlBaru: string) => void;
  kunciReset: string | number;
}

export default function EditorTeksBeritaAdmin({
  nilai,
  onChange,
  kunciReset,
}: EditorTeksBeritaAdminProps) {
  const refEditor = useRef<HTMLDivElement>(null);
  const refRentangTersimpan = useRef<Range | null>(null);
  const refNilaiawal = useRef(nilai);
  refNilaiawal.current = nilai;

  const [panelTautanTerbuka, setPanelTautanTerbuka] = useState(false);
  const [urlTautan, setUrlTautan] = useState('https://');

  // Isi ulang kanvas editor saat berpindah artikel (tambah baru / edit artikel lain)
  useEffect(() => {
    const elemen = refEditor.current;
    if (!elemen) return;
    const htmlAwal = sanitasiHtmlBerita(refNilaiawal.current);
    elemen.innerHTML = htmlAwal || '<p><br></p>';
  }, [kunciReset]);

  const kirimPerubahan = () => {
    const elemen = refEditor.current;
    if (!elemen) return;
    onChange(sanitasiHtmlBerita(elemen.innerHTML));
  };

  const jalankanPerintah = (perintah: string, argumen?: string) => {
    const elemen = refEditor.current;
    if (!elemen) return;
    elemen.focus();
    document.execCommand(perintah, false, argumen);
    kirimPerubahan();
  };

  const bukaInputTautan = () => {
    const seleksi = window.getSelection();
    if (seleksi && seleksi.rangeCount > 0) {
      refRentangTersimpan.current = seleksi.getRangeAt(0).cloneRange();
    }
    setUrlTautan('https://');
    setPanelTautanTerbuka(true);
  };

  const terapkanTautan = () => {
    const urlBersih = urlTautan.trim();
    if (!urlBersih || urlBersih === 'https://') {
      setPanelTautanTerbuka(false);
      return;
    }

    const elemen = refEditor.current;
    if (elemen) {
      elemen.focus();
      const seleksi = window.getSelection();
      if (seleksi && refRentangTersimpan.current) {
        seleksi.removeAllRanges();
        seleksi.addRange(refRentangTersimpan.current);
      }
      document.execCommand('createLink', false, urlBersih);
      kirimPerubahan();
    }

    setPanelTautanTerbuka(false);
  };

  const tanganiTempel = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const htmlPapanKlip = event.clipboardData.getData('text/html');
    const teksPapanKlip = event.clipboardData.getData('text/plain');

    if (htmlPapanKlip) {
      const bersih = sanitasiHtmlBerita(htmlPapanKlip);
      document.execCommand('insertHTML', false, bersih);
    } else if (teksPapanKlip) {
      const bersih = sanitasiHtmlBerita(teksPapanKlip);
      document.execCommand('insertHTML', false, bersih);
    }
    kirimPerubahan();
  };

  return (
    <div className="space-y-1.5">
      <div className="overflow-hidden rounded-md border border-border-strong bg-surface focus-within:border-primary">
        {/* Bilah Alat Format (Toolbar) */}
        <div
          role="toolbar"
          aria-label="Pemformatan teks isi berita"
          className="flex flex-wrap items-center gap-1 border-b border-border-subtle bg-surface-subtle px-2.5 py-2"
        >
          {/* Kelompok Ukuran Teks */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('formatBlock', 'H2')}
            title="Judul Bagian Besar"
            className="inline-flex h-8 items-center rounded border border-border-subtle bg-surface px-2.5 text-xs font-bold text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            Judul Bagian
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('formatBlock', 'H3')}
            title="Subjudul"
            className="inline-flex h-8 items-center rounded border border-border-subtle bg-surface px-2.5 text-xs font-semibold text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            Subjudul
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('formatBlock', 'P')}
            title="Paragraf Normal"
            className="inline-flex h-8 items-center rounded border border-border-subtle bg-surface px-2.5 text-xs font-medium text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            Paragraf
          </button>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-border-subtle sm:inline-block"
          />

          {/* Kelompok Tebal / Miring / Garis Bawah */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('bold')}
            aria-label="Tebalkan teks (Bold)"
            title="Tebal (Ctrl+B)"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon icon={faBold} className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('italic')}
            aria-label="Miringkan teks (Italic)"
            title="Miring (Ctrl+I)"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon icon={faItalic} className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('underline')}
            aria-label="Garis bawahi teks (Underline)"
            title="Garis Bawah (Ctrl+U)"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faUnderline}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-border-subtle sm:inline-block"
          />

          {/* Kelompok Daftar & Kutipan */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('insertUnorderedList')}
            aria-label="Daftar poin bertitik"
            title="Daftar Poin"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faListUl}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('insertOrderedList')}
            aria-label="Daftar bernomor urut"
            title="Daftar Angka"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faListOl}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => jalankanPerintah('formatBlock', 'BLOCKQUOTE')}
            aria-label="Kutipan penting"
            title="Kotak Kutipan"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-border-subtle bg-surface text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faQuoteLeft}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </button>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-5 w-px bg-border-subtle sm:inline-block"
          />

          {/* Tautan & Bersihkan Format */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={bukaInputTautan}
            aria-label="Sisipkan tautan"
            title="Sisipkan Tautan (Link)"
            className="inline-flex h-8 items-center gap-1.5 rounded border border-border-subtle bg-surface px-2.5 text-xs font-semibold text-content transition-colors hover:border-border-strong hover:bg-surface-muted"
          >
            <FontAwesomeIcon
              icon={faLink}
              className="h-3 w-3 text-primary-text"
              aria-hidden="true"
            />
            <span>Link</span>
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              jalankanPerintah('removeFormat');
              jalankanPerintah('formatBlock', 'P');
            }}
            aria-label="Bersihkan pemformatan teks"
            title="Kembalikan ke teks normal"
            className="inline-flex h-8 items-center gap-1.5 rounded border border-border-subtle bg-surface px-2.5 text-xs font-medium text-content-muted transition-colors hover:border-border-strong hover:bg-surface-muted hover:text-content"
          >
            <FontAwesomeIcon
              icon={faEraser}
              className="h-3 w-3"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Reset Format</span>
          </button>
        </div>

        {/* Baris Sisip URL Tautan (Opsional) */}
        {panelTautanTerbuka && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle bg-surface px-3 py-2">
            <label
              htmlFor="input-url-editor"
              className="text-xs font-bold text-content"
            >
              Alamat Tautan:
            </label>
            <input
              id="input-url-editor"
              type="url"
              value={urlTautan}
              onChange={(e) => setUrlTautan(e.target.value)}
              placeholder="https://contoh.go.id"
              className="min-h-[34px] min-w-[200px] flex-1 rounded border border-border-strong bg-surface px-2.5 py-1 text-xs text-content focus:border-primary"
            />
            <button
              type="button"
              onClick={terapkanTautan}
              className="inline-flex h-[34px] items-center gap-1 rounded bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <FontAwesomeIcon icon={faCheck} className="h-3 w-3" aria-hidden="true" />
              <span>Terapkan</span>
            </button>
            <button
              type="button"
              onClick={() => setPanelTautanTerbuka(false)}
              aria-label="Batal tambah tautan"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded border border-border-subtle bg-surface text-content-muted hover:bg-surface-subtle"
            >
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Kanvas Tulis Konten */}
        <div
          ref={refEditor}
          role="textbox"
          aria-multiline="true"
          aria-label="Editor isi berita lengkap"
          contentEditable
          suppressContentEditableWarning
          onInput={kirimPerubahan}
          onBlur={kirimPerubahan}
          onPaste={tanganiTempel}
          className="konten-berita-kaya min-h-[260px] w-full bg-surface p-4 outline-none sm:min-h-[300px]"
        />
      </div>

      <p className="text-xs text-content-muted">
        Sorot teks lalu klik tombol di bilah atas untuk mengubah ukuran judul,
        menebalkan huruf, atau membuat daftar poin dan angka.
      </p>
    </div>
  );
}
