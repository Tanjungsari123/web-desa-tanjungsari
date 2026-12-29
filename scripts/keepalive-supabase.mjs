import fs from 'node:fs';
import path from 'node:path';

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

  const endpoint = `${url}/rest/v1/info_desa?select=id,nama_desa&limit=1`;
  const waktu = new Date().toISOString();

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
      `Keep-alive gagal: HTTP ${respons.status} ${respons.statusText} pada ${waktu}.`,
    );
  }

  const data = await respons.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(
      `Keep-alive menerima respons kosong atau tidak valid pada ${waktu}.`,
    );
  }

  console.log(
    `[LULUS] Keep-alive Supabase berhasil pada ${waktu} | status=${respons.status} | baris=${data.length}`,
  );
}

main().catch((err) => {
  console.error(`[GAGAL] ${err.message}`);
  process.exit(1);
});
