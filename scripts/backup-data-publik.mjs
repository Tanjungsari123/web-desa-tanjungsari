import fs from 'node:fs';
import path from 'node:path';

const DAFTAR_TABEL_PUBLIK = [
  { nama: 'info_desa', order: 'id.asc' },
  { nama: 'profil_desa', order: 'id.asc' },
  { nama: 'berita', order: 'dibuat_pada.desc' },
  { nama: 'statistik_desa', order: 'id.asc' },
  { nama: 'perangkat_desa', order: 'urutan.asc' },
  { nama: 'lembaga_desa', order: 'urutan.asc' },
  { nama: 'layanan_surat', order: 'urutan.asc' },
  { nama: 'titik_peta', order: 'urutan.asc' },
  { nama: 'umkm', order: 'urutan.asc' },
  { nama: 'wisata_desa', order: 'urutan.asc' },
];

const KOLOM_MEDIA = [
  'foto_hero_url',
  'foto_bagan_struktur_url',
  'gambar_url',
  'foto_url',
  'logo_url',
];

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
      'BAHAYA KEAMANAN: Kunci yang digunakan adalah sb_secret_ (service key), bukan kunci publik anon/publishable.',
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
          'BAHAYA KEAMANAN: JWT yang digunakan memiliki role "service_role". Gunakan hanya kunci publik "anon".',
        );
      }
    } catch (err) {
      if (String(err.message).includes('BAHAYA KEAMANAN')) {
        throw err;
      }
    }
  }
}

function ambilFolderKeluaran() {
  const args = process.argv.slice(2);
  const idxOut = args.indexOf('--out');
  if (idxOut >= 0 && args[idxOut + 1]) {
    return path.resolve(process.cwd(), args[idxOut + 1]);
  }
  return path.resolve(process.cwd(), 'backup-output');
}

async function main() {
  muatEnvLokal();

  const url = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const anonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!url || !anonKey || url.includes('[') || anonKey.includes('[')) {
    throw new Error(
      'Variabel SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi dengan nilai valid.',
    );
  }

  periksaBukanServiceRole(anonKey);

  const outDir = ambilFolderKeluaran();
  fs.mkdirSync(outDir, { recursive: true });

  const ringkasanTabel = {};
  const setMedia = new Set();

  for (const tabel of DAFTAR_TABEL_PUBLIK) {
    const endpoint = `${url}/rest/v1/${tabel.nama}?select=*&order=${encodeURIComponent(tabel.order)}`;
    const respons = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept: 'application/json',
      },
    });

    if (!respons.ok) {
      throw new Error(
        `Gagal mengekspor tabel "${tabel.nama}": HTTP ${respons.status} ${respons.statusText}`,
      );
    }

    const data = await respons.json();
    if (!Array.isArray(data)) {
      throw new Error(
        `Respons tabel "${tabel.nama}" bukan array JSON yang valid.`,
      );
    }

    const fileTujuan = path.join(outDir, `${tabel.nama}.json`);
    fs.writeFileSync(fileTujuan, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    ringkasanTabel[tabel.nama] = data.length;

    for (const baris of data) {
      if (!baris || typeof baris !== 'object') continue;
      for (const kolom of KOLOM_MEDIA) {
        const nilai = baris[kolom];
        if (
          typeof nilai === 'string' &&
          nilai.includes('/storage/v1/object/public/')
        ) {
          setMedia.add(nilai);
        }
      }
    }

    console.log(`[OK] ${tabel.nama}.json -> ${data.length} baris`);
  }

  const daftarMediaStorage = Array.from(setMedia).sort();
  const metadata = {
    dibuat_pada_utc: new Date().toISOString(),
    sumber: 'supabase-rest-anon-publik',
    catatan:
      'Backup data publik terbit (tidak mencakup draf internal maupun tabel admins).',
    ringkasan_tabel: ringkasanTabel,
    daftar_media_storage: daftarMediaStorage,
  };

  fs.writeFileSync(
    path.join(outDir, 'metadata.json'),
    `${JSON.stringify(metadata, null, 2)}\n`,
    'utf8',
  );

  const totalBaris = Object.values(ringkasanTabel).reduce(
    (sum, n) => sum + n,
    0,
  );
  console.log(
    `[LULUS] Backup publik selesai: ${DAFTAR_TABEL_PUBLIK.length} tabel, ${totalBaris} total baris, ${daftarMediaStorage.length} URL media storage.`,
  );
}

main().catch((err) => {
  console.error(`[GAGAL] ${err.message}`);
  process.exit(1);
});
