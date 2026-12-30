import {
  apakahSupabaseAktif,
  getSupabaseClient,
  hapusSemuaCachePublik,
} from './supabase';

export const BUCKET_MEDIA_DESA = 'media-desa';
export const BATAS_UKURAN_FOTO_BYTE = 2 * 1024 * 1024; // 2 MB

export type FolderMediaDesa =
  | 'berita'
  | 'umkm'
  | 'wisata'
  | 'perangkat'
  | 'lembaga'
  | 'identitas';

export type StatusSesiAdmin =
  | { status: 'supabase_belum_aktif'; email: null }
  | { status: 'belum_login'; email: null }
  | { status: 'bukan_admin'; email: string }
  | { status: 'admin_sah'; email: string };

/**
 * Menerjemahkan pesan galat teknis Supabase ke bahasa Indonesia yang jelas
 * bagi perangkat desa.
 */
export function terjemahkanGalatAdmin(galat: unknown): string {
  const pesan =
    galat instanceof Error
      ? galat.message
      : typeof galat === 'object' && galat !== null && 'message' in galat
        ? String((galat as { message: unknown }).message)
        : String(galat ?? '');

  const p = pesan.toLowerCase();

  if (p.includes('invalid login credentials')) {
    return 'Email atau kata sandi tidak sesuai. Periksa kembali penulisan huruf besar-kecil kata sandi Anda.';
  }
  if (p.includes('email not confirmed')) {
    return 'Email akun ini belum dikonfirmasi di dashboard Supabase Authentication.';
  }
  if (p.includes('too many requests') || p.includes('rate limit')) {
    return 'Terlalu banyak percobaan masuk dalam waktu singkat. Tunggu sekitar 1 menit lalu coba kembali.';
  }
  if (
    p.includes('row-level security') ||
    p.includes('permission denied') ||
    p.includes('42501')
  ) {
    return 'Akses ditolak keamanan database: hanya akun yang terdaftar resmi sebagai Admin Perangkat Desa yang boleh mengubah data.';
  }
  if (p.includes('failed to fetch') || p.includes('networkerror')) {
    return 'Koneksi internet ke server database terputus. Periksa jaringan Anda lalu coba simpan kembali.';
  }
  return pesan || 'Terjadi kendala yang tidak terduga. Silakan coba kembali.';
}

/**
 * Memeriksa sesi login aktif sekaligus memvalidasi keanggotaan `public.is_admin()`.
 */
export async function periksaSesiAdmin(): Promise<StatusSesiAdmin> {
  if (!apakahSupabaseAktif()) {
    return { status: 'supabase_belum_aktif', email: null };
  }

  const client = await getSupabaseClient();
  const {
    data: { session },
    error: galatSesi,
  } = await client.auth.getSession();

  if (galatSesi || !session?.user) {
    return { status: 'belum_login', email: null };
  }

  const email = session.user.email ?? 'Pengguna Terautentikasi';
  const { data: apakahAdmin, error: galatRpc } = await client.rpc('is_admin');

  if (galatRpc || apakahAdmin !== true) {
    return { status: 'bukan_admin', email };
  }

  return { status: 'admin_sah', email };
}

/**
 * Login menggunakan email & kata sandi Supabase Auth lalu memeriksa hak `is_admin()`.
 */
export async function masukAdmin(
  email: string,
  kataSandi: string,
): Promise<StatusSesiAdmin> {
  const client = await getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password: kataSandi,
  });

  if (error) {
    throw new Error(terjemahkanGalatAdmin(error));
  }

  if (!data.session?.user) {
    return { status: 'belum_login', email: null };
  }

  const { data: apakahAdmin, error: galatRpc } = await client.rpc('is_admin');
  const emailLogin = data.session.user.email ?? email.trim();

  if (galatRpc || apakahAdmin !== true) {
    return { status: 'bukan_admin', email: emailLogin };
  }

  return { status: 'admin_sah', email: emailLogin };
}

/**
 * Keluar dari sesi admin dan membersihkan cache pembacaan publik.
 */
export async function keluarAdmin(): Promise<void> {
  if (!apakahSupabaseAktif()) {
    return;
  }
  const client = await getSupabaseClient();
  await client.auth.signOut();
  hapusSemuaCachePublik();
}

/**
 * Mengompres berkas gambar (JPEG/PNG/WebP) di sisi klien menjadi format WebP
 * ringan agar hemat kuota gratis 1 GB Supabase Storage.
 */
export async function kompresGambarKeWebP(
  berkas: File,
  lebarMaks = 1200,
): Promise<Blob> {
  const tipeDiizinkan = ['image/jpeg', 'image/png', 'image/webp'];
  if (!tipeDiizinkan.includes(berkas.type)) {
    throw new Error(
      'Format berkas tidak didukung. Gunakan foto berformat JPG, PNG, atau WebP (bukan SVG/PDF).',
    );
  }

  if (berkas.size > 12 * 1024 * 1024) {
    throw new Error(
      'Ukuran foto asli terlalu besar (maksimal 12 MB sebelum dikompres). Pilih foto dengan resolusi lebih wajar.',
    );
  }

  const urlObjek = URL.createObjectURL(berkas);
  try {
    const gambar = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error('Berkas gambar rusak atau tidak dapat dibaca.'));
      img.src = urlObjek;
    });

    const skala =
      gambar.naturalWidth > lebarMaks ? lebarMaks / gambar.naturalWidth : 1;
    const lebar = Math.max(1, Math.round(gambar.naturalWidth * skala));
    const tinggi = Math.max(1, Math.round(gambar.naturalHeight * skala));

    const kanvas = document.createElement('canvas');
    kanvas.width = lebar;
    kanvas.height = tinggi;

    const konteks = kanvas.getContext('2d');
    if (!konteks) {
      throw new Error('Peramban tidak mendukung pemrosesan kanvas gambar.');
    }

    konteks.drawImage(gambar, 0, 0, lebar, tinggi);

    const cetakBlob = (kualitas: number) =>
      new Promise<Blob>((resolve, reject) => {
        kanvas.toBlob(
          (hasil) => {
            if (hasil) resolve(hasil);
            else reject(new Error('Gagal mengonversi foto ke format WebP.'));
          },
          'image/webp',
          kualitas,
        );
      });

    let blobHasil = await cetakBlob(0.8);
    if (blobHasil.size > BATAS_UKURAN_FOTO_BYTE) {
      blobHasil = await cetakBlob(0.62);
    }

    if (blobHasil.size > BATAS_UKURAN_FOTO_BYTE) {
      throw new Error(
        'Ukuran foto setelah kompresi masih melebihi batas 2 MB. Gunakan foto yang lebih ringkas.',
      );
    }

    return blobHasil;
  } finally {
    URL.revokeObjectURL(urlObjek);
  }
}

/**
 * Mengekstrak path objek di dalam bucket `media-desa` dari URL publik Supabase.
 * Mengembalikan `null` bila URL adalah aset lokal seperti `/images/contoh/...`.
 */
export function ekstrakPathMediaDesa(url?: string | null): string | null {
  if (!url) return null;
  const penanda = `/storage/v1/object/public/${BUCKET_MEDIA_DESA}/`;
  const indeks = url.indexOf(penanda);
  if (indeks === -1) {
    return null;
  }
  const pathBersih = decodeURIComponent(
    url.slice(indeks + penanda.length).split('?')[0],
  );
  return pathBersih || null;
}

/**
 * Menghapus file foto lama dari bucket `media-desa` bila file tersebut memang
 * berasal dari unggahan Storage (tidak mengganggu foto contoh statis lokal).
 */
export async function hapusFotoLamaMediaDesa(
  urlFotoLama?: string | null,
): Promise<void> {
  await hapusBanyakFotoMediaDesa([urlFotoLama]);
}

/**
 * Menghapus banyak file foto sekaligus dari bucket `media-desa` dalam satu
 * permintaan batch (mengabaikan foto contoh statis lokal).
 */
export async function hapusBanyakFotoMediaDesa(
  daftarUrl: Array<string | null | undefined>,
): Promise<void> {
  if (!apakahSupabaseAktif() || daftarUrl.length === 0) {
    return;
  }

  const daftarPath = Array.from(
    new Set(
      daftarUrl
        .map((url) => ekstrakPathMediaDesa(url))
        .filter((p): p is string => Boolean(p)),
    ),
  );

  if (daftarPath.length === 0) {
    return;
  }

  try {
    const client = await getSupabaseClient();
    await client.storage.from(BUCKET_MEDIA_DESA).remove(daftarPath);
  } catch {
    // Jangan gagalkan penyimpanan/penghapusan data utama apabila penghapusan file lama terkendala
  }
}

/**
 * Mengompres foto ke WebP, mengunggahnya ke subfolder bucket `media-desa`,
 * menghapus foto unggahan lama (bila ada), dan mengembalikan URL publik baru.
 */
export async function unggahFotoMediaDesa(
  folder: FolderMediaDesa,
  berkas: File,
  urlFotoLama?: string | null,
  lebarMaksKustom?: number,
): Promise<{ urlPublik: string; ukuranKb: number }> {
  const lebarMaks =
    lebarMaksKustom ??
    (folder === 'lembaga' ? 480 : folder === 'perangkat' ? 640 : 1200);
  const blobWebp = await kompresGambarKeWebP(berkas, lebarMaks);

  const client = await getSupabaseClient();
  const kodeAcak = Math.random().toString(36).slice(2, 8);
  const pathTujuan = `${folder}/${Date.now()}-${kodeAcak}.webp`;

  const { error } = await client.storage
    .from(BUCKET_MEDIA_DESA)
    .upload(pathTujuan, blobWebp, {
      contentType: 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) {
    throw new Error(terjemahkanGalatAdmin(error));
  }

  const { data } = client.storage
    .from(BUCKET_MEDIA_DESA)
    .getPublicUrl(pathTujuan);

  if (urlFotoLama && urlFotoLama !== data.publicUrl) {
    await hapusFotoLamaMediaDesa(urlFotoLama);
  }

  return {
    urlPublik: data.publicUrl,
    ukuranKb: Math.max(1, Math.round(blobWebp.size / 1024)),
  };
}
