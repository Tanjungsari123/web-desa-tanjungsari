import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function muatEnvLokal() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }
  const isi = fs.readFileSync(envPath, 'utf8');
  for (const barisMentah of isi.split(/\r?\n/)) {
    const baris = barisMentah.trim();
    if (!baris || baris.startsWith('#')) continue;
    const idxSamaDengan = baris.indexOf('=');
    if (idxSamaDengan <= 0) continue;
    const kunci = baris.slice(0, idxSamaDengan).trim();
    const nilai = baris
      .slice(idxSamaDengan + 1)
      .trim()
      .replace(/^['"]|['"]$/g, '');
    if (!(kunci in process.env)) {
      process.env[kunci] = nilai;
    }
  }
}

function periksaBukanServiceRole(key) {
  if (key.startsWith('sb_secret_')) {
    throw new Error(
      'BAHAYA KEAMANAN: Kunci yang dimasukkan adalah sb_secret_ (service key), bukan kunci publik anon/publishable!',
    );
  }
  const bagian = key.split('.');
  if (bagian.length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(bagian[1], 'base64url').toString('utf8'),
      );
      if (payload.role === 'service_role') {
        throw new Error(
          'BAHAYA KEAMANAN: JWT yang dimasukkan memiliki role "service_role"! Segera ganti dengan kunci publik "anon".',
        );
      }
    } catch (err) {
      if (String(err.message).includes('BAHAYA KEAMANAN')) {
        throw err;
      }
    }
  }
}

async function main() {
  muatEnvLokal();

  const url = (process.env.VITE_SUPABASE_URL ?? '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

  if (!url || !anonKey || url.includes('[') || anonKey.includes('[')) {
    console.error(
      'Gagal: File .env belum berisi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY yang valid.',
    );
    process.exit(1);
  }

  periksaBukanServiceRole(anonKey);

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const hasilUji = [];
  const catat = (nama, lulus, rincian) => {
    hasilUji.push({ nama, lulus, rincian });
    const simbol = lulus ? '[LULUS]' : '[GAGAL]';
    console.log(`${simbol} ${nama} -> ${rincian}`);
  };

  // 1. Baca berita terbit berhasil & tidak ada draf bocor
  {
    const { data, error } = await supabase
      .from('berita')
      .select('id, judul, terbit');
    const adaDraf = (data ?? []).some((b) => b.terbit === false);
    const lulus = !error && Array.isArray(data) && data.length >= 1 && !adaDraf;
    catat(
      'Anon SELECT berita terbit',
      lulus,
      error
        ? `Error: ${error.message}`
        : `${data.length} berita terbit terbaca, 0 draf bocor`,
    );
  }

  // 2. Query langsung berita draf (terbit = false) harus menghasilkan 0 baris
  {
    const { data, error } = await supabase
      .from('berita')
      .select('id, judul')
      .eq('terbit', false);
    const lulus = !error && Array.isArray(data) && data.length === 0;
    catat(
      'Anon SELECT berita draf (terbit=false) disembunyikan',
      lulus,
      error ? `Error: ${error.message}` : `${data.length} baris draf terlihat`,
    );
  }

  // 3. Tabel admins tertutup rapat dari anon
  {
    const { data, error } = await supabase.from('admins').select('email');
    const lulus = Boolean(error) || (Array.isArray(data) && data.length === 0);
    catat(
      'Anon tidak dapat melihat daftar email di tabel admins',
      lulus,
      error ? `Ditolak (${error.message})` : `0 baris terlihat`,
    );
  }

  // 4. Pembacaan ke-9 tabel konten publik lainnya berhasil
  {
    const tabelPublik = [
      'info_desa',
      'profil_desa',
      'statistik_desa',
      'perangkat_desa',
      'lembaga_desa',
      'layanan_surat',
      'titik_peta',
      'umkm',
      'wisata_desa',
    ];
    const ringkasan = [];
    let semuaBerhasil = true;

    for (const tbl of tabelPublik) {
      const { data, error } = await supabase.from(tbl).select('*');
      if (error || !Array.isArray(data) || data.length === 0) {
        semuaBerhasil = false;
        ringkasan.push(`${tbl}:ERR(${error?.message ?? '0 baris'})`);
      } else {
        ringkasan.push(`${tbl}:${data.length}`);
      }
    }

    catat(
      'Anon SELECT seluruh 9 tabel publik lainnya',
      semuaBerhasil,
      ringkasan.join(', '),
    );
  }

  // 5. Anon INSERT ke berita wajib ditolak RLS
  {
    const { error } = await supabase.from('berita').insert({
      judul: 'Percobaan Tulis Anonim',
      isi: 'Harus ditolak oleh RLS',
      terbit: true,
    });
    catat(
      'Anon INSERT ke tabel berita ditolak RLS',
      Boolean(error),
      error ? `Ditolak (${error.code ?? ''} ${error.message})` : 'BAHAYA: Insert berhasil!',
    );
  }

  // 6. Anon UPDATE ke info_desa wajib ditolak / 0 baris berubah
  {
    const { data, error } = await supabase
      .from('info_desa')
      .update({ nama_desa: 'PERCOBAAN UBAH ANON' })
      .eq('id', 1)
      .select();
    const ditolak = Boolean(error) || !data || data.length === 0;
    catat(
      'Anon UPDATE ke tabel info_desa ditolak RLS',
      ditolak,
      error
        ? `Ditolak (${error.code ?? ''} ${error.message})`
        : `${data?.length ?? 0} baris terpengaruh`,
    );
  }

  // 7. Anon DELETE dari umkm wajib ditolak / 0 baris terhapus
  {
    const { data, error } = await supabase
      .from('umkm')
      .delete()
      .eq('id', 1)
      .select();
    const ditolak = Boolean(error) || !data || data.length === 0;
    catat(
      'Anon DELETE dari tabel umkm ditolak RLS',
      ditolak,
      error
        ? `Ditolak (${error.code ?? ''} ${error.message})`
        : `${data?.length ?? 0} baris terhapus`,
    );
  }

  // 8. Anon unggah file ke bucket Storage media-desa wajib ditolak
  {
    const blobUji = new Blob(['uji'], { type: 'image/webp' });
    const { error } = await supabase.storage
      .from('media-desa')
      .upload('berita/uji-anon-ditolak.webp', blobUji, { upsert: true });
    catat(
      'Anon UPLOAD ke bucket Storage media-desa ditolak RLS',
      Boolean(error),
      error ? `Ditolak (${error.message})` : 'BAHAYA: Upload anon berhasil!',
    );
  }

  const gagal = hasilUji.filter((u) => !u.lulus);
  console.log('\n------------------------------------------------------------');
  if (gagal.length > 0) {
    console.error(`HASIL AKHIR: ${gagal.length} pengujian keamanan RLS GAGAL!`);
    process.exit(1);
  } else {
    console.log(
      `HASIL AKHIR: Seluruh ${hasilUji.length}/${hasilUji.length} pengujian RLS LULUS AMAN.`,
    );
  }
}

main().catch((err) => {
  console.error('Galat saat menjalankan uji RLS:', err.message);
  process.exit(1);
});
