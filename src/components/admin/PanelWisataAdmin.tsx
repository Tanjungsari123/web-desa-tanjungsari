import { useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faEye,
  faEyeSlash,
  faFloppyDisk,
  faPenToSquare,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type { KategoriWisata, TitikPetaItem } from '../../lib/types';
import { usePaginasi } from '../../lib/paginasi';
import { getSupabaseClient, hapusSemuaCachePublik } from '../../lib/supabase';
import {
  hapusBanyakFotoMediaDesa,
  hapusFotoLamaMediaDesa,
  terjemahkanGalatAdmin,
} from '../../lib/admin';
import { useSeleksiMassal } from '../../lib/seleksiMassal';
import Pager from '../Pager';
import BilahSeleksiMassal, { CheckboxItemAdmin } from './BilahSeleksiMassal';
import CariAdminBar from './CariAdminBar';
import InputDaftarTeks from './InputDaftarTeks';
import {
  DialogKonfirmasiHapus,
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';
import UnggahFotoAdmin from './UnggahFotoAdmin';

const DAFTAR_KATEGORI_WISATA: KategoriWisata[] = [
  'Agrowisata',
  'Wisata Alam',
  'Budaya & Edukasi',
];

interface BarisWisataAdmin {
  id: number;
  nama_destinasi: string;
  kategori: KategoriWisata;
  dusun: string;
  foto_url: string | null;
  ringkasan: string;
  deskripsi_lengkap: string;
  daya_tarik: string[];
  fasilitas: string[];
  jam_kunjung: string;
  tiket_masuk: string;
  id_titik_peta: number | null;
  sorotan_utama: boolean;
  aktif: boolean;
  urutan: number;
}

const FORM_AWAL: Omit<BarisWisataAdmin, 'id'> & { id: number | null } = {
  id: null,
  nama_destinasi: '',
  kategori: 'Agrowisata',
  dusun: 'Dusun II',
  foto_url: null,
  ringkasan: '',
  deskripsi_lengkap: '',
  daya_tarik: [''],
  fasilitas: [''],
  jam_kunjung: 'Terbuka setiap hari pukul 06.00 - 17.30 WIB',
  tiket_masuk: 'Gratis / terbuka untuk umum',
  id_titik_peta: null,
  sorotan_utama: false,
  aktif: true,
  urutan: 1,
};

export default function PanelWisataAdmin() {
  const [daftar, setDaftar] = useState<BarisWisataAdmin[]>([]);
  const [kataCari, setKataCari] = useState('');
  const [daftarTitikPeta, setDaftarTitikPeta] = useState<TitikPetaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [modeForm, setModeForm] = useState(false);
  const [form, setForm] = useState(FORM_AWAL);
  const [targetHapus, setTargetHapus] = useState<BarisWisataAdmin | null>(null);
  const [konfirmasiHapusMassal, setKonfirmasiHapusMassal] = useState(false);
  const [memprosesMassal, setMemprosesMassal] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatData = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const [resWisata, resTitik] = await Promise.all([
        client
          .from('wisata_desa')
          .select('*')
          .order('urutan', { ascending: true }),
        client
          .from('titik_peta')
          .select('id, nama, kategori, dusun, lat, lng, deskripsi, keterangan_lokasi')
          .order('urutan', { ascending: true }),
      ]);

      if (resWisata.error) throw resWisata.error;

      const titikList: TitikPetaItem[] = (resTitik.data ?? []).map((t) => ({
        id: Number(t.id),
        nama: String(t.nama ?? ''),
        kategori: t.kategori as TitikPetaItem['kategori'],
        dusun: String(t.dusun ?? ''),
        koordinat: [Number(t.lat), Number(t.lng)],
        deskripsi: String(t.deskripsi ?? ''),
        keterangan_lokasi: String(t.keterangan_lokasi ?? ''),
      }));
      setDaftarTitikPeta(titikList);

      setDaftar(
        (resWisata.data ?? []).map((b) => ({
          id: Number(b.id),
          nama_destinasi: String(b.nama_destinasi ?? ''),
          kategori: b.kategori as KategoriWisata,
          dusun: String(b.dusun ?? ''),
          foto_url: b.foto_url ? String(b.foto_url) : null,
          ringkasan: String(b.ringkasan ?? ''),
          deskripsi_lengkap: String(b.deskripsi_lengkap ?? ''),
          daya_tarik: Array.isArray(b.daya_tarik)
            ? (b.daya_tarik as string[])
            : [],
          fasilitas: Array.isArray(b.fasilitas)
            ? (b.fasilitas as string[])
            : [],
          jam_kunjung: String(b.jam_kunjung ?? ''),
          tiket_masuk: String(b.tiket_masuk ?? ''),
          id_titik_peta:
            b.id_titik_peta !== null && b.id_titik_peta !== undefined
              ? Number(b.id_titik_peta)
              : null,
          sorotan_utama: Boolean(b.sorotan_utama),
          aktif: Boolean(b.aktif),
          urutan: Number(b.urutan ?? 1),
        })),
      );
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  const daftarTersaring = useMemo(() => {
    const kueri = kataCari.trim().toLowerCase();
    if (!kueri) return daftar;
    return daftar.filter(
      (item) =>
        item.nama_destinasi.toLowerCase().includes(kueri) ||
        item.kategori.toLowerCase().includes(kueri) ||
        item.dusun.toLowerCase().includes(kueri) ||
        item.ringkasan.toLowerCase().includes(kueri),
    );
  }, [daftar, kataCari]);

  const halaman = usePaginasi(daftarTersaring, kataCari);
  const seleksi = useSeleksiMassal(daftar, halaman.item, daftarTersaring);

  const bukaTambah = () => {
    setNotifikasi(null);
    const pinDefault =
      daftarTitikPeta.find((t) => t.kategori === 'wisata')?.id ??
      daftarTitikPeta[0]?.id ??
      null;
    setForm({
      ...FORM_AWAL,
      id_titik_peta: pinDefault,
      urutan: daftar.length + 1,
    });
    setModeForm(true);
  };

  const bukaEdit = (item: BarisWisataAdmin) => {
    setNotifikasi(null);
    setForm({
      ...item,
      daya_tarik: item.daya_tarik.length > 0 ? item.daya_tarik : [''],
      fasilitas: item.fasilitas.length > 0 ? item.fasilitas : [''],
    });
    setModeForm(true);
  };

  const simpanWisata = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();

      if (form.sorotan_utama) {
        await client
          .from('wisata_desa')
          .update({ sorotan_utama: false })
          .neq('id', form.id ?? 0);
      }

      const muatan = {
        nama_destinasi: form.nama_destinasi.trim(),
        kategori: form.kategori,
        dusun: form.dusun.trim(),
        foto_url: form.foto_url,
        ringkasan: form.ringkasan.trim(),
        deskripsi_lengkap:
          form.deskripsi_lengkap.trim() || form.ringkasan.trim(),
        daya_tarik: form.daya_tarik.map((d) => d.trim()).filter(Boolean),
        fasilitas: form.fasilitas.map((f) => f.trim()).filter(Boolean),
        jam_kunjung: form.jam_kunjung.trim(),
        tiket_masuk: form.tiket_masuk.trim(),
        id_titik_peta: form.id_titik_peta,
        sorotan_utama: form.sorotan_utama,
        aktif: form.aktif,
        urutan: Number(form.urutan) || 1,
      };

      if (form.id) {
        const { error } = await client
          .from('wisata_desa')
          .update(muatan)
          .eq('id', form.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('wisata_desa').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatData();
      setModeForm(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: form.id
          ? 'Destinasi wisata berhasil diperbarui.'
          : 'Destinasi wisata baru berhasil ditambahkan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  const ubahStatusAktifMassal = async (aktifBaru: boolean) => {
    if (seleksi.jumlahTerpilih === 0) return;
    setMemprosesMassal(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const jumlah = seleksi.jumlahTerpilih;
      const { error } = await client
        .from('wisata_desa')
        .update({ aktif: aktifBaru })
        .in('id', seleksi.idTerpilih);
      if (error) throw error;

      hapusSemuaCachePublik();
      seleksi.bersihkanSeleksi();
      await muatData();
      setNotifikasi({
        jenis: 'berhasil',
        teks: aktifBaru
          ? `${jumlah} destinasi wisata terpilih berhasil diaktifkan di halaman publik.`
          : `${jumlah} destinasi wisata terpilih berhasil disembunyikan dari halaman publik.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMemprosesMassal(false);
    }
  };

  const jalankanHapusMassal = async () => {
    if (seleksi.jumlahTerpilih === 0) return;
    setMenghapus(true);
    try {
      const daftarFoto = seleksi.itemTerpilih.map((w) => w.foto_url);
      const daftarId = [...seleksi.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('wisata_desa')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      await hapusBanyakFotoMediaDesa(daftarFoto);
      hapusSemuaCachePublik();
      setKonfirmasiHapusMassal(false);
      seleksi.bersihkanSeleksi();
      await muatData();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} destinasi wisata berhasil dihapus secara permanen.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  const konfirmasiHapus = async () => {
    if (!targetHapus) return;
    setMenghapus(true);
    try {
      const client = await getSupabaseClient();
      const { error } = await client
        .from('wisata_desa')
        .delete()
        .eq('id', targetHapus.id);
      if (error) throw error;

      await hapusFotoLamaMediaDesa(targetHapus.foto_url);
      hapusSemuaCachePublik();
      setTargetHapus(null);
      await muatData();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Destinasi wisata berhasil dihapus.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  if (modeForm) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker-editorial">Formulir Wisata Desa</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {form.id ? 'Edit Destinasi Wisata' : 'Tambah Destinasi Wisata'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeForm(false)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content hover:bg-surface-subtle"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="h-3.5 w-3.5 text-primary-text"
              aria-hidden="true"
            />
            <span>Kembali ke Daftar</span>
          </button>
        </div>

        <NotifikasiAdmin
          pesan={notifikasi}
          onTutup={() => setNotifikasi(null)}
        />

        <form
          onSubmit={(e) => void simpanWisata(e)}
          className="card-surface space-y-5 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="nama-wisata"
                className="block text-sm font-bold text-content"
              >
                Nama Destinasi Wisata *
              </label>
              <input
                id="nama-wisata"
                type="text"
                required
                value={form.nama_destinasi}
                onChange={(e) =>
                  setForm({ ...form, nama_destinasi: e.target.value })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="kategori-wisata"
                className="block text-sm font-bold text-content"
              >
                Kategori Wisata
              </label>
              <select
                id="kategori-wisata"
                value={form.kategori}
                onChange={(e) =>
                  setForm({
                    ...form,
                    kategori: e.target.value as KategoriWisata,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              >
                {DAFTAR_KATEGORI_WISATA.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dusun-wisata"
                className="block text-sm font-bold text-content"
              >
                Lokasi Dusun *
              </label>
              <input
                id="dusun-wisata"
                type="text"
                required
                value={form.dusun}
                onChange={(e) => setForm({ ...form, dusun: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="jam-wisata"
                className="block text-sm font-bold text-content"
              >
                Jam Kunjung *
              </label>
              <input
                id="jam-wisata"
                type="text"
                required
                value={form.jam_kunjung}
                onChange={(e) =>
                  setForm({ ...form, jam_kunjung: e.target.value })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="tiket-wisata"
                className="block text-sm font-bold text-content"
              >
                Informasi Tiket / Ketentuan *
              </label>
              <input
                id="tiket-wisata"
                type="text"
                required
                value={form.tiket_masuk}
                onChange={(e) =>
                  setForm({ ...form, tiket_masuk: e.target.value })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="titik-peta-wisata"
                className="block text-sm font-bold text-content"
              >
                Titik Pin pada Peta Wilayah Desa
              </label>
              <select
                id="titik-peta-wisata"
                value={form.id_titik_peta ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    id_titik_peta: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              >
                <option value="">Pilih titik di Peta Desa</option>
                {daftarTitikPeta.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nama} ({t.dusun})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="urutan-wisata"
                className="block text-sm font-bold text-content"
              >
                Urutan Tampil
              </label>
              <input
                id="urutan-wisata"
                type="number"
                min={1}
                value={form.urutan}
                onChange={(e) =>
                  setForm({ ...form, urutan: Number(e.target.value) || 1 })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-md border border-border-subtle bg-surface-subtle p-3.5 sm:flex-row sm:gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-content">
              <input
                type="checkbox"
                checked={form.sorotan_utama}
                onChange={(e) =>
                  setForm({ ...form, sorotan_utama: e.target.checked })
                }
                className="h-4 w-4 accent-primary"
              />
              <span>Tampilkan sebagai Destinasi Sorotan Utama (Kartu Lebar)</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-content">
              <input
                type="checkbox"
                checked={form.aktif}
                onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              <span>Aktif di halaman publik</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="ringkasan-wisata"
                  className="block text-sm font-bold text-content"
                >
                  Ringkasan Singkat *
                </label>
                <textarea
                  id="ringkasan-wisata"
                  required
                  rows={3}
                  value={form.ringkasan}
                  onChange={(e) =>
                    setForm({ ...form, ringkasan: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="deskripsi-wisata"
                  className="block text-sm font-bold text-content"
                >
                  Deskripsi Lengkap Destinasi *
                </label>
                <textarea
                  id="deskripsi-wisata"
                  required
                  rows={5}
                  value={form.deskripsi_lengkap}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi_lengkap: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <UnggahFotoAdmin
                label="Foto Destinasi Wisata"
                folder="wisata"
                fotoUrl={form.foto_url}
                onChange={(url) => setForm({ ...form, foto_url: url })}
              />

              <InputDaftarTeks
                label="Daya Tarik Utama"
                nilai={form.daya_tarik}
                onChange={(daya_tarik) => setForm({ ...form, daya_tarik })}
                placeholder="Contoh: Panorama matahari terbit di hamparan sawah"
                labelTambah="Tambah daya tarik"
              />

              <InputDaftarTeks
                label="Fasilitas Pendukung"
                nilai={form.fasilitas}
                onChange={(fasilitas) => setForm({ ...form, fasilitas })}
                placeholder="Contoh: Saung istirahat tepi pematang"
                labelTambah="Tambah fasilitas"
                className="flex-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModeForm(false)}
              disabled={menyimpan}
              className="inline-flex min-h-[44px] items-center rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content hover:bg-surface-subtle"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="inline-flex min-h-[44px] items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
            >
              <FontAwesomeIcon
                icon={faFloppyDisk}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Wisata Desa'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="kicker-editorial">Potensi Alam &amp; Budaya</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Destinasi Wisata Desa ({daftar.length})
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola agrowisata, wisata alam, dan wisata edukasi budaya desa.
          </p>
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:self-auto"
        >
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tambah Destinasi Wisata</span>
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat daftar wisata desa...
        </div>
      ) : daftar.length === 0 ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Belum ada data wisata desa.
        </div>
      ) : (
        <div className="space-y-4">
          <CariAdminBar
            nilai={kataCari}
            onChange={setKataCari}
            placeholder="Cari nama destinasi, kategori, atau dusun..."
            labelAria="Cari destinasi wisata"
            jumlahHasil={daftarTersaring.length}
            jumlahTotal={daftar.length}
            satuan="destinasi wisata"
          />

          <BilahSeleksiMassal
            jumlahTerpilih={seleksi.jumlahTerpilih}
            jumlahTampil={halaman.item.length}
            jumlahTersaring={daftarTersaring.length}
            satuan="destinasi wisata"
            semuaTampilTerpilih={seleksi.semuaTampilTerpilih}
            sebagianTampilTerpilih={seleksi.sebagianTampilTerpilih}
            semuaTersaringTerpilih={seleksi.semuaTersaringTerpilih}
            sedangMemproses={memprosesMassal || menghapus}
            onToggleSemuaTampil={seleksi.toggleSemuaTampil}
            onPilihSemuaTersaring={seleksi.pilihSemuaTersaring}
            onBersihkanSeleksi={seleksi.bersihkanSeleksi}
            onHapusTerpilih={() => setKonfirmasiHapusMassal(true)}
            aksiTambahan={[
              {
                label: 'Tampilkan',
                ikon: faEye,
                onClick: () => void ubahStatusAktifMassal(true),
              },
              {
                label: 'Sembunyikan',
                ikon: faEyeSlash,
                onClick: () => void ubahStatusAktifMassal(false),
              },
            ]}
          />

          {daftarTersaring.length === 0 ? (
            <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
              <p>Tidak ada destinasi wisata yang cocok dengan pencarian Anda.</p>
              <button
                type="button"
                onClick={() => setKataCari('')}
                className="inline-flex min-h-[38px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {halaman.item.map((item) => {
                const terpilih = seleksi.apakahTerpilih(item.id);
                return (
                <article
                  key={item.id}
                  className={`card-surface flex h-full flex-col overflow-hidden rounded-md transition-colors ${
                    terpilih ? 'border-primary ring-2 ring-primary/30' : ''
                  }`}
                >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-surface-subtle">
                <div className="absolute top-2.5 left-2.5 z-10 rounded bg-surface shadow-sm">
                  <CheckboxItemAdmin
                    checked={terpilih}
                    onChange={() => seleksi.toggleItem(item.id)}
                    labelAria={`Pilih destinasi wisata ${item.nama_destinasi}`}
                  />
                </div>
                {item.foto_url ? (
                  <img
                    src={item.foto_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium text-content-muted">
                    Belum ada foto
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {item.sorotan_utama && (
                    <span className="rounded border border-primary bg-primary px-2 py-0.5 font-bold text-primary-foreground uppercase">
                      Sorotan Utama
                    </span>
                  )}
                  {!item.aktif && (
                    <span className="rounded border border-border-subtle bg-surface-subtle px-2 py-0.5 font-bold text-content-muted uppercase">
                      Disembunyikan
                    </span>
                  )}
                  <span className="font-bold text-primary-text uppercase">
                    {item.kategori}
                  </span>
                  <span className="text-content-muted">&bull; {item.dusun}</span>
                </div>

                <h3 className="mt-1.5 font-sans text-base font-bold leading-snug text-content">
                  {item.nama_destinasi}
                </h3>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-content-muted">
                  {item.ringkasan}
                </p>

                <div className="mt-auto flex items-center justify-end gap-2 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => bukaEdit(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
                  >
                    <FontAwesomeIcon
                      icon={faPenToSquare}
                      className="h-3.5 w-3.5 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetHapus(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-1.5 text-xs font-semibold text-status-error-text hover:opacity-90"
                  >
                    <FontAwesomeIcon
                      icon={faTrash}
                      className="h-3 w-3"
                      aria-hidden="true"
                    />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Pager
        halaman={halaman.halaman}
        totalHalaman={halaman.totalHalaman}
        onUbahHalaman={halaman.setHalaman}
        dari={halaman.dari}
        sampai={halaman.sampai}
        total={halaman.total}
        labelItem="destinasi wisata"
        labelNavigasi="Navigasi halaman daftar destinasi wisata"
      />

      <DialogKonfirmasiHapus
        terbuka={targetHapus !== null}
        judulItem={targetHapus?.nama_destinasi ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setTargetHapus(null)}
        onKonfirmasi={() => void konfirmasiHapus()}
      />

      <DialogKonfirmasiHapus
        terbuka={konfirmasiHapusMassal}
        judulItem={`${seleksi.jumlahTerpilih} destinasi wisata terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setKonfirmasiHapusMassal(false)}
        onKonfirmasi={() => void jalankanHapusMassal()}
      />
    </div>
  );
}
