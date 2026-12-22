const TAG_DIIZINKAN = new Set([
  'p',
  'h2',
  'h3',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'blockquote',
  'a',
  'br',
]);

function loloskanEntitas(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function apakahKontenHtmlBerita(isi: string): boolean {
  return /<\/?(p|h2|h3|strong|b|em|i|u|ul|ol|li|blockquote|a|br|div)\b/i.test(
    isi,
  );
}

/**
 * Mengubah isi berita lama (teks polos berpemisah baris kosong) menjadi HTML paragraf,
 * serta melakukan sanitasi whitelist ketat pada isi berita Rich Text agar bebas XSS.
 */
export function sanitasiHtmlBerita(isiMentah: string): string {
  const isi = (isiMentah ?? '').trim();
  if (!isi) {
    return '';
  }

  if (!apakahKontenHtmlBerita(isi)) {
    return isi
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${loloskanEntitas(p).replace(/\n/g, '<br />')}</p>`)
      .join('');
  }

  if (typeof DOMParser === 'undefined') {
    return `<p>${loloskanEntitas(ekstrakTeksPolosBerita(isi))}</p>`;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${isi}</div>`, 'text/html');
  const akar = doc.body.firstElementChild;
  if (!akar) {
    return '';
  }

  const bersihkanSimpul = (simpul: Node): string => {
    if (simpul.nodeType === Node.TEXT_NODE) {
      return loloskanEntitas(simpul.textContent ?? '');
    }

    if (simpul.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const elemen = simpul as Element;
    let tag = elemen.tagName.toLowerCase();

    if (tag === 'script' || tag === 'style' || tag === 'iframe') {
      return '';
    }

    if (tag === 'div') {
      tag = 'p';
    } else if (tag === 'h1') {
      tag = 'h2';
    } else if (tag === 'h4' || tag === 'h5' || tag === 'h6') {
      tag = 'h3';
    }

    const isiAnak = Array.from(elemen.childNodes)
      .map(bersihkanSimpul)
      .join('');

    if (!TAG_DIIZINKAN.has(tag)) {
      return isiAnak;
    }

    if (tag === 'br') {
      return '<br />';
    }

    if (tag === 'a') {
      const hrefMentah = (elemen.getAttribute('href') ?? '').trim();
      const aman = /^(https?:\/\/|mailto:|tel:|\/)/i.test(hrefMentah);
      if (!aman) {
        return isiAnak;
      }
      const eksternal = /^https?:\/\//i.test(hrefMentah);
      const atributTambahan = eksternal
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${loloskanEntitas(hrefMentah)}"${atributTambahan}>${isiAnak}</a>`;
    }

    if (!isiAnak.trim() && (tag === 'p' || tag === 'h2' || tag === 'h3')) {
      return '';
    }

    return `<${tag}>${isiAnak}</${tag}>`;
  };

  const hasil = Array.from(akar.childNodes).map(bersihkanSimpul).join('').trim();
  return hasil || `<p>${loloskanEntitas(ekstrakTeksPolosBerita(isi))}</p>`;
}

/**
 * Mengekstrak teks polos bersih dari konten berita (baik HTML Rich Text maupun teks biasa)
 * untuk ringkasan kartu berita dan meta description SEO.
 */
export function ekstrakTeksPolosBerita(isiMentah: string): string {
  if (!isiMentah) return '';
  return isiMentah
    .replace(/<\/(p|div|h[1-6]|li|blockquote|br)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
