import { useEffect } from 'react';

export const SITE_URL =
  'https://web-desa-tanjungsari.123kkntanjungsari.workers.dev';

const DEFAULT_DESCRIPTION =
  'Portal resmi informasi publik, pengumuman kegiatan warga, dan panduan persyaratan layanan surat Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.';

export interface OpsiMetaHalaman {
  noIndex?: boolean;
}

function aturMetaTag(
  selector: string,
  atributKunci: 'name' | 'property',
  nilaiKunci: string,
  content: string,
) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(atributKunci, nilaiKunci);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

/**
 * Mengatur `<title>`, `<meta name="description">`, canonical, Open Graph,
 * serta arahan `robots` secara dinamis di setiap halaman agar ramah mesin
 * pencari dan pembaca layar.
 */
export function usePageMeta(
  title: string,
  description: string = DEFAULT_DESCRIPTION,
  options?: OpsiMetaHalaman,
) {
  const noIndex = options?.noIndex;

  useEffect(() => {
    document.title = title;

    const pathBersih =
      typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
    const urlKanokal = `${SITE_URL}${pathBersih}`;
    const cegahIndeks = Boolean(noIndex) || pathBersih.startsWith('/admin');

    aturMetaTag('meta[name="description"]', 'name', 'description', description);
    aturMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    aturMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      description,
    );
    aturMetaTag('meta[property="og:url"]', 'property', 'og:url', urlKanokal);
    aturMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      cegahIndeks ? 'noindex, nofollow' : 'index, follow',
    );

    let linkCanonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.rel = 'canonical';
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.href = urlKanokal;
  }, [title, description, noIndex]);
}
