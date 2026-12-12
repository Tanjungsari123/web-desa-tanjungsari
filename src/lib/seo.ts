import { useEffect } from 'react';

const DEFAULT_DESCRIPTION =
  'Portal resmi informasi publik, pengumuman kegiatan warga, dan panduan persyaratan layanan surat Pemerintah Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya.';

/**
 * Mengatur `<title>` dan `<meta name="description">` secara dinamis
 * di setiap halaman agar ramah mesin pencari dan pembaca layar.
 */
export function usePageMeta(title: string, description: string = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    document.title = title;

    let metaTag = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.name = 'description';
      document.head.appendChild(metaTag);
    }
    metaTag.content = description;
  }, [title, description]);
}
