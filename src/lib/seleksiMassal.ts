import { useCallback, useEffect, useMemo, useState } from 'react';

/**
 * Hook pengelolaan state checkbox pilih banyak item (Select / Select All)
 * yang mendukung daftar berpaginasi maupun daftar penuh.
 */
export function useSeleksiMassal<T extends { id: number }>(
  semuaItem: T[],
  itemTampil: T[],
  itemTersaring: T[] = semuaItem,
) {
  const [idTerpilih, setIdTerpilih] = useState<number[]>([]);

  // Bersihkan ID yang sudah tidak ada di daftar utama (misal sesudah dihapus)
  useEffect(() => {
    setIdTerpilih((lama) => {
      if (lama.length === 0) return lama;
      const setValid = new Set(semuaItem.map((item) => item.id));
      const bersih = lama.filter((id) => setValid.has(id));
      return bersih.length === lama.length ? lama : bersih;
    });
  }, [semuaItem]);

  const setTerpilih = useMemo(() => new Set(idTerpilih), [idTerpilih]);

  const apakahTerpilih = useCallback(
    (id: number) => setTerpilih.has(id),
    [setTerpilih],
  );

  const toggleItem = useCallback((id: number) => {
    setIdTerpilih((lama) =>
      lama.includes(id) ? lama.filter((x) => x !== id) : [...lama, id],
    );
  }, []);

  const idTampil = useMemo(
    () => itemTampil.map((item) => item.id),
    [itemTampil],
  );

  const jumlahTampilTerpilih = useMemo(
    () => idTampil.filter((id) => setTerpilih.has(id)).length,
    [idTampil, setTerpilih],
  );

  const semuaTampilTerpilih =
    idTampil.length > 0 && jumlahTampilTerpilih === idTampil.length;
  const sebagianTampilTerpilih =
    jumlahTampilTerpilih > 0 && !semuaTampilTerpilih;

  const semuaTersaringTerpilih =
    itemTersaring.length > 0 &&
    itemTersaring.every((item) => setTerpilih.has(item.id));

  const toggleSemuaTampil = useCallback(() => {
    setIdTerpilih((lama) => {
      const setLama = new Set(lama);
      const semuaSudah =
        idTampil.length > 0 && idTampil.every((id) => setLama.has(id));

      if (semuaSudah) {
        const setHapus = new Set(idTampil);
        return lama.filter((id) => !setHapus.has(id));
      }

      const gabungan = new Set(lama);
      for (const id of idTampil) {
        gabungan.add(id);
      }
      return Array.from(gabungan);
    });
  }, [idTampil]);

  const pilihSemuaTersaring = useCallback(() => {
    setIdTerpilih((lama) => {
      const gabungan = new Set(lama);
      for (const item of itemTersaring) {
        gabungan.add(item.id);
      }
      return Array.from(gabungan);
    });
  }, [itemTersaring]);

  const bersihkanSeleksi = useCallback(() => {
    setIdTerpilih([]);
  }, []);

  const itemTerpilih = useMemo(
    () => semuaItem.filter((item) => setTerpilih.has(item.id)),
    [semuaItem, setTerpilih],
  );

  return {
    idTerpilih,
    itemTerpilih,
    jumlahTerpilih: idTerpilih.length,
    apakahTerpilih,
    toggleItem,
    toggleSemuaTampil,
    pilihSemuaTersaring,
    bersihkanSeleksi,
    semuaTampilTerpilih,
    sebagianTampilTerpilih,
    semuaTersaringTerpilih,
  };
}
