import type {
  KategoriJabatanPerangkat,
  PerangkatDesaItem,
} from './types';

export interface SimpulPohonPerangkat {
  data: PerangkatDesaItem;
  anak: SimpulPohonPerangkat[];
  kedalaman: number;
}

function urutkanPerangkat(daftar: PerangkatDesaItem[]): PerangkatDesaItem[] {
  return [...daftar].sort((a, b) => {
    const selisihUrutan = (a.urutan ?? 0) - (b.urutan ?? 0);
    if (selisihUrutan !== 0) return selisihUrutan;
    return a.id - b.id;
  });
}

/**
 * Menghasilkan peta `id -> parent_id` efektif.
 * Bila kolom `parent_id` belum tersedia di database (`undefined` pada semua baris),
 * fallback otomatis mengikuti struktur baku 4 tingkat `kategori_jabatan`.
 */
function buatPetaIndukEfektif(
  daftarUrut: PerangkatDesaItem[],
): Map<number, number | null> {
  const peta = new Map<number, number | null>();
  const kolomParentTersedia = daftarUrut.some(
    (p) => p.parent_id !== undefined,
  );

  if (kolomParentTersedia) {
    for (const item of daftarUrut) {
      peta.set(item.id, item.parent_id ?? null);
    }
    return peta;
  }

  const kades = daftarUrut.find((p) => p.kategori_jabatan === 'kepala_desa');
  const sekdes = daftarUrut.find(
    (p) =>
      p.kategori_jabatan === 'sekretariat' && /sekretaris/i.test(p.jabatan),
  );

  for (const item of daftarUrut) {
    if (kades && item.id === kades.id) {
      peta.set(item.id, null);
    } else if (sekdes && item.id === sekdes.id) {
      peta.set(item.id, kades ? kades.id : null);
    } else if (item.kategori_jabatan === 'sekretariat') {
      peta.set(item.id, sekdes ? sekdes.id : kades ? kades.id : null);
    } else if (
      item.kategori_jabatan === 'pelaksana_teknis' ||
      item.kategori_jabatan === 'kewilayahan'
    ) {
      peta.set(item.id, kades ? kades.id : null);
    } else {
      peta.set(item.id, null);
    }
  }

  return peta;
}

/**
 * Menyusun array daftar perangkat desa datar menjadi struktur pohon rekursif.
 * Dilengkapi pengaman circular reference agar tidak pernah terjadi loop tak berujung
 * maupun node yang hilang.
 */
export function bangunPohonPerangkat(
  daftar: PerangkatDesaItem[],
): SimpulPohonPerangkat[] {
  const daftarUrut = urutkanPerangkat(daftar);
  const petaItem = new Map<number, PerangkatDesaItem>();
  for (const item of daftarUrut) {
    petaItem.set(item.id, item);
  }

  const petaInduk = buatPetaIndukEfektif(daftarUrut);
  const petaAnak = new Map<number, PerangkatDesaItem[]>();
  const calonAkar: PerangkatDesaItem[] = [];

  for (const item of daftarUrut) {
    const idInduk = petaInduk.get(item.id) ?? null;
    if (
      idInduk === null ||
      idInduk === item.id ||
      !petaItem.has(idInduk)
    ) {
      calonAkar.push(item);
    } else {
      const daftarAnak = petaAnak.get(idInduk) ?? [];
      daftarAnak.push(item);
      petaAnak.set(idInduk, daftarAnak);
    }
  }

  const terkunjungi = new Set<number>();

  const bangunSimpul = (
    item: PerangkatDesaItem,
    kedalaman: number,
  ): SimpulPohonPerangkat => {
    terkunjungi.add(item.id);
    const anakLangsung = (petaAnak.get(item.id) ?? []).filter(
      (a) => !terkunjungi.has(a.id),
    );
    return {
      data: item,
      kedalaman,
      anak: anakLangsung.map((a) => bangunSimpul(a, kedalaman + 1)),
    };
  };

  const akar: SimpulPohonPerangkat[] = [];
  for (const item of calonAkar) {
    if (!terkunjungi.has(item.id)) {
      akar.push(bangunSimpul(item, 0));
    }
  }

  // Pengaman jika terdapat siklus terisolasi tanpa akar yang valid
  for (const item of daftarUrut) {
    if (!terkunjungi.has(item.id)) {
      akar.push(bangunSimpul(item, 0));
    }
  }

  return akar;
}

/**
 * Mengembalikan himpunan ID berisi `idNode` itu sendiri beserta seluruh turunannya.
 * Digunakan untuk mencegah circular reference saat memindahkan induk sebuah node.
 */
export function ambilSemuaIdTurunan(
  daftar: PerangkatDesaItem[],
  idNode: number,
): Set<number> {
  const daftarUrut = urutkanPerangkat(daftar);
  const petaInduk = buatPetaIndukEfektif(daftarUrut);
  const petaAnak = new Map<number, number[]>();

  for (const item of daftarUrut) {
    const idInduk = petaInduk.get(item.id) ?? null;
    if (idInduk !== null && idInduk !== item.id) {
      const arr = petaAnak.get(idInduk) ?? [];
      arr.push(item.id);
      petaAnak.set(idInduk, arr);
    }
  }

  const hasil = new Set<number>();
  const antrean: number[] = [idNode];

  while (antrean.length > 0) {
    const sekarang = antrean.shift()!;
    if (hasil.has(sekarang)) continue;
    hasil.add(sekarang);
    for (const idAnak of petaAnak.get(sekarang) ?? []) {
      if (!hasil.has(idAnak)) {
        antrean.push(idAnak);
      }
    }
  }

  return hasil;
}

/**
 * Daftar opsi dropdown induk (`parent_id`) yang valid untuk form tambah/edit node,
 * diurutkan pre-order sesuai struktur pohon dan mengecualikan diri sendiri serta turunannya.
 */
export function ambilOpsiIndukValid(
  daftar: PerangkatDesaItem[],
  idSedangDiedit: number | null,
): Array<{ id: number; label: string }> {
  const terlarang =
    idSedangDiedit !== null
      ? ambilSemuaIdTurunan(daftar, idSedangDiedit)
      : new Set<number>();

  const akar = bangunPohonPerangkat(daftar);
  const opsi: Array<{ id: number; label: string }> = [];

  const telusuri = (simpul: SimpulPohonPerangkat) => {
    if (!terlarang.has(simpul.data.id)) {
      opsi.push({
        id: simpul.data.id,
        label: `${'\u2014 '.repeat(simpul.kedalaman)}${simpul.data.jabatan} (${simpul.data.nama})`,
      });
    }
    for (const anak of simpul.anak) {
      telusuri(anak);
    }
  };

  for (const simpul of akar) {
    telusuri(simpul);
  }

  return opsi;
}

/**
 * Menyarankan `kategori_jabatan` awal saat menambahkan cabang baru di bawah node induk.
 */
export function inferKategoriDariInduk(
  induk: PerangkatDesaItem | null,
): KategoriJabatanPerangkat {
  if (induk === null) {
    return 'kepala_desa';
  }
  if (induk.kategori_jabatan === 'kepala_desa') {
    return 'pelaksana_teknis';
  }
  return induk.kategori_jabatan;
}
