import type { SupabaseClient } from '@supabase/supabase-js';

const AWALAN_CACHE_SESI = 'desa-tanjungsari-cache:';

const urlMentah = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const anonKeyMentah =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/**
 * Memeriksa apakah kredensial publik Supabase sudah dikonfigurasi dengan benar
 * (bukan string kosong dan bukan teks placeholder `[...]`).
 */
export function apakahSupabaseAktif(): boolean {
  if (!urlMentah || !anonKeyMentah) {
    return false;
  }
  if (urlMentah.includes('[') || anonKeyMentah.includes('[')) {
    return false;
  }
  return /^https?:\/\//i.test(urlMentah);
}

let janjiKlienSupabase: Promise<SupabaseClient> | null = null;

/**
 * Mengambil instance tunggal SupabaseClient yang dimuat secara lazy
 * agar bundel utama tetap ringan dan skor Lighthouse mobile terjaga tinggi.
 */
export async function getSupabaseClient(): Promise<SupabaseClient> {
  if (!apakahSupabaseAktif()) {
    throw new Error(
      'Konfigurasi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diatur.',
    );
  }

  if (!janjiKlienSupabase) {
    janjiKlienSupabase = import('@supabase/supabase-js').then(
      ({ createClient }) =>
        createClient(urlMentah, anonKeyMentah, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        }),
    );
  }

  return janjiKlienSupabase;
}

function simpanCacheSesi<T>(kunci: string, data: T): void {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(
        `${AWALAN_CACHE_SESI}${kunci}`,
        JSON.stringify(data),
      );
    }
  } catch {
    // Abaikan jika penyimpanan sesi penuh atau dibatasi peramban
  }
}

function bacaCacheSesi<T>(kunci: string): { ditemukan: boolean; nilai: T | null } {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const mentah = window.sessionStorage.getItem(
        `${AWALAN_CACHE_SESI}${kunci}`,
      );
      if (mentah !== null) {
        return { ditemukan: true, nilai: JSON.parse(mentah) as T };
      }
    }
  } catch {
    // Abaikan jika JSON cache rusak
  }
  return { ditemukan: false, nilai: null };
}

/**
 * Menghapus seluruh cache pembacaan sesi publik (berguna saat admin menyimpan perubahan di Tahap 9).
 */
export function hapusSemuaCachePublik(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    const daftarKunci: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith(AWALAN_CACHE_SESI)) {
        daftarKunci.push(k);
      }
    }
    for (const k of daftarKunci) {
      window.sessionStorage.removeItem(k);
    }
  } catch {
    // Abaikan kendala akses sessionStorage
  }
}

/**
 * Menjalankan pembacaan data publik dengan aturan produksi yang jujur dan aman:
 * 1. Bila `.env` Supabase belum diisi (pengembangan lokal), gunakan data contoh JSON lokal.
 * 2. Bila `.env` Supabase sudah aktif, baca langsung dari Supabase dan simpan ke cache sesi.
 *    Jika tabel kosong (0 baris), kembalikan apa adanya tanpa menampilkan data dummy JSON.
 * 3. Bila koneksi jaringan ke Supabase gagal di tengah sesi, gunakan cache sesi asli terakhir
 *    bila tersedia; jika belum ada cache, lempar galat agar UI menampilkan tombol "Muat ulang".
 */
export async function jalankanQueryPublik<T>(
  kunciCache: string,
  pemuatSupabase: (client: SupabaseClient) => Promise<T>,
  pemuatLokal: () => T | Promise<T>,
): Promise<T> {
  if (!apakahSupabaseAktif()) {
    return await pemuatLokal();
  }

  try {
    const client = await getSupabaseClient();
    const hasil = await pemuatSupabase(client);
    simpanCacheSesi(kunciCache, hasil);
    return hasil;
  } catch (galat) {
    const cadangan = bacaCacheSesi<T>(kunciCache);
    if (cadangan.ditemukan && cadangan.nilai !== null) {
      return cadangan.nilai;
    }
    throw galat;
  }
}
