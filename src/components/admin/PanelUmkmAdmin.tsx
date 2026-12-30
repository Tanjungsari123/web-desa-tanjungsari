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
import type { KategoriUmkm, TitikPetaItem } from '../../lib/types';
import { DAFTAR_KATEGORI_UMKM } from '../../lib/umkm';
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

interface BarisUmkmAdmin {
  id: number;
  nama_produk: string;
  kategori: KategoriUmkm;
  kisaran_harga: string;
  pelaku_usaha: string;
  dusun: string;
  nomor_whatsapp: string;
  foto_url: string | null;
  ringkasan: string;
  deskripsi_lengkap: string;
  keunggulan: string[];
  id_titik_peta: number | null;
  aktif: boolean;
  urutan: number;
}

const FORM_AWAL: Omit<BarisUmkmAdmin, 'id'> & { id: number | null } = {
  id: null,
  nama_produk: '',
  kategori: 'Kuliner & Olahan Pangan',
  kisaran_harga: '',
  pelaku_usaha: '',
  dusun: 'Dusun I',
  nomor_whatsapp: '',
  foto_url: null,
  ringkasan: '',
  deskripsi_lengkap: '',
  keunggulan: [''],
  id_titik_peta: null,
  aktif: true,
  urutan: 1,
};

export default function PanelUmkmAdmin() {
  const [daftar, setDaftar] = useState<BarisUmkmAdmin[]>([]);
  const [kataCari, setKataCari] = useState('');
  const [daftarTitikPeta, setDaftarTitikPeta] = useState<TitikPetaItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [modeForm, setModeForm] = useState(false);
  const [form, setForm] = useState(FORM_AWAL);
  const [targetHapus, setTargetHapus] = useState<BarisUmkmAdmin | null>(null);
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
      const [resUmkm, resTitik] = await Promise.all([
        client.from('umkm').select('*').order('urutan', { ascending: true }),
        client
          .from('titik_peta')
          .select('id, nama, kategori, dusun, lat, lng, deskripsi, keterangan_lokasi')
          .order('urutan', { ascending: true }),
      ]);

      if (resUmkm.error) throw resUmkm.error;

      setDaftar(
        (resUmkm.data ?? []).map((b) => ({
          id: Number(b.id),
          nama_produk: String(b.nama_produk ?? ''),
          kategori: b.kategori as KategoriUmkm,
          kisaran_harga: String(b.kisaran_harga ?? ''),
          pelaku_usaha: String(b.pelaku_usaha ?? ''),
          dusun: String(b.dusun ?? ''),
          nomor_whatsapp: String(b.nomor_whatsapp ?? ''),
          foto_url: b.foto_url ? String(b.foto_url) : null,
          ringkasan: String(b.ringkasan ?? ''),
          deskripsi_lengkap: String(b.deskripsi_lengkap ?? ''),
          keunggulan: Array.isArray(b.keunggulan)
            ? (b.keunggulan as string[])
            : [],
          id_titik_peta:
            b.id_titik_peta !== null && b.id_titik_peta !== undefined
              ? Number(b.id_titik_peta)
              : null,
          aktif: Boolean(b.aktif),
          urutan: Number(b.urutan ?? 1),
        })),
      );

      setDaftarTitikPeta(
        (resTitik.data ?? []).map((t) => ({
          id: Number(t.id),
          nama: String(t.nama ?? ''),
          kategori: t.kategori as TitikPetaItem['kategori'],
          dusun: String(t.dusun ?? ''),
          koordinat: [Number(t.lat), Number(t.lng)],
          deskripsi: String(t.deskripsi ?? ''),
          keterangan_lokasi: String(t.keterangan_lokasi ?? ''),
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
        item.nama_produk.toLowerCase().includes(kueri) ||
        item.kategori.toLowerCase().includes(kueri) ||
        item.pelaku_usaha.toLowerCase().includes(kueri) ||
        item.dusun.toLowerCase().includes(kueri) ||
        item.kisaran_harga.toLowerCase().includes(kueri) ||
        item.ringkasan.toLowerCase().includes(kueri),
    );
  }, [daftar, kataCari]);

  const halaman = usePaginasi(daftarTersaring, kataCari);
  const seleksi = useSeleksiMassal(daftar, halaman.item, daftarTersaring);

  const bukaTambah = () => {
    setNotifikasi(null);
    setForm({ ...FORM_AWAL, urutan: daftar.length + 1 });
    setModeForm(true);
  };

  const bukaEdit = (item: BarisUmkmAdmin) => {
    setNotifikasi(null);
    setForm({
      ...item,
      keunggulan: item.keunggulan.length > 0 ? item.keunggulan : [''],
    });
    setModeForm(true);
  };

  const simpanUmkm = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const keunggulanBersih = form.keunggulan
        .map((k) => k.trim())
        .filter(Boolean);

      const muatan = {
        nama_produk: form.nama_produk.trim(),
        kategori: form.kategori,
        kisaran_harga: form.kisaran_harga.trim(),
        pelaku_usaha: form.pelaku_usaha.trim(),
        dusun: form.dusun.trim(),
        nomor_whatsapp: form.nomor_whatsapp.trim(),
        foto_url: form.foto_url,
        ringkasan: form.ringkasan.trim(),
        deskripsi_lengkap:
          form.deskripsi_lengkap.trim() || form.ringkasan.trim(),
        keunggulan: keunggulanBersih,
        id_titik_peta: form.id_titik_peta,
        aktif: form.aktif,
        urutan: Number(form.urutan) || 1,
      };

      if (form.id) {
        const { error } = await client
          .from('umkm')
          .update(muatan)
          .eq('id', form.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('umkm').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatData();
      setModeForm(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: form.id
          ? 'Data produk UMKM berhasil diperbarui.'
          : 'Produk UMKM baru berhasil ditambahkan.',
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
        .from('umkm')
        .update({ aktif: aktifBaru })
        .in('id', seleksi.idTerpilih);
      if (error) throw error;

      hapusSemuaCachePublik();
      seleksi.bersihkanSeleksi();
      await muatData();
      setNotifikasi({
        jenis: 'berhasil',
        teks: aktifBaru
          ? `${jumlah} produk UMKM terpilih berhasil diaktifkan di halaman publik.`
          : `${jumlah} produk UMKM terpilih berhasil disembunyikan dari halaman publik.`,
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
      const daftarFoto = seleksi.itemTerpilih.map((u) => u.foto_url);
      const daftarId = [...seleksi.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('umkm')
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
        teks: `${daftarId.length} produk UMKM berhasil dihapus secara permanen.`,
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
        .from('umkm')
        .delete()
        .eq('id', targetHapus.id);
      if (error) throw error;

      await hapusFotoLamaMediaDesa(targetHapus.foto_url);
      hapusSemuaCachePublik();
      setTargetHapus(null);
      await muatData();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Produk UMKM berhasil dihapus.',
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
            <p className="kicker-editorial">Formulir UMKM Unggulan</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {form.id ? 'Edit Produk UMKM' : 'Tambah Produk UMKM Baru'}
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
          onSubmit={(e) => void simpanUmkm(e)}
          className="card-surface space-y-5 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="nama-umkm"
                className="block text-sm font-bold text-content"
              >
                Nama Produk UMKM *
              </label>
              <input
                id="nama-umkm"
                type="text"
                required
                value={form.nama_produk}
                onChange={(e) =>
                  setForm({ ...form, nama_produk: e.target.value })
                }
                placeholder="Contoh: Gula Aren Cetak Murni"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="kategori-umkm"
                className="block text-sm font-bold text-content"
              >
                Kategori *
              </label>
              <select
                id="kategori-umkm"
                value={form.kategori}
                onChange={(e) =>
                  setForm({
                    ...form,
                    kategori: e.target.value as KategoriUmkm,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              >
                {DAFTAR_KATEGORI_UMKM.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="harga-umkm"
                className="block text-sm font-bold text-content"
              >
                Kisaran Harga *
              </label>
              <input
                id="harga-umkm"
                type="text"
                required
                value={form.kisaran_harga}
                onChange={(e) =>
                  setForm({ ...form, kisaran_harga: e.target.value })
                }
                placeholder="Contoh: Rp25.000 - Rp35.000 / kg"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="pelaku-umkm"
                className="block text-sm font-bold text-content"
              >
                Nama Pelaku Usaha / Kelompok *
              </label>
              <input
                id="pelaku-umkm"
                type="text"
                required
                value={form.pelaku_usaha}
                onChange={(e) =>
                  setForm({ ...form, pelaku_usaha: e.target.value })
                }
                placeholder="Contoh: Kelompok Pengrajin Dusun III"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="dusun-umkm"
                className="block text-sm font-bold text-content"
              >
                Lokasi Dusun *
              </label>
              <input
                id="dusun-umkm"
                type="text"
                required
                value={form.dusun}
                onChange={(e) => setForm({ ...form, dusun: e.target.value })}
                placeholder="Contoh: Dusun I"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="wa-umkm"
                className="block text-sm font-bold text-content"
              >
                Nomor WhatsApp Penjual
              </label>
              <input
                id="wa-umkm"
                type="text"
                value={form.nomor_whatsapp}
                onChange={(e) =>
                  setForm({ ...form, nomor_whatsapp: e.target.value })
                }
                placeholder="Contoh: 081234567890 (atau kosongkan jika belum ada)"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="titik-peta-umkm"
                className="block text-sm font-bold text-content"
              >
                Hubungkan ke Titik Peta Desa (Opsional)
              </label>
              <select
                id="titik-peta-umkm"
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
                <option value="">Tidak dihubungkan ke pin peta</option>
                {daftarTitikPeta.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nama} ({t.dusun})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="urutan-umkm"
                className="block text-sm font-bold text-content"
              >
                Urutan Tampil
              </label>
              <input
                id="urutan-umkm"
                type="number"
                min={1}
                value={form.urutan}
                onChange={(e) =>
                  setForm({ ...form, urutan: Number(e.target.value) || 1 })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-content">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(e) =>
                    setForm({ ...form, aktif: e.target.checked })
                  }
                  className="h-4 w-4 accent-primary"
                />
                <span>Tampilkan produk ini di halaman publik UMKM</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="ringkasan-umkm"
                  className="block text-sm font-bold text-content"
                >
                  Ringkasan Singkat (Tampil di Kartu Katalog) *
                </label>
                <textarea
                  id="ringkasan-umkm"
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
                  htmlFor="deskripsi-umkm"
                  className="block text-sm font-bold text-content"
                >
                  Deskripsi Lengkap Produk *
                </label>
                <textarea
                  id="deskripsi-umkm"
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
                label="Foto Produk UMKM"
                folder="umkm"
                fotoUrl={form.foto_url}
                onChange={(url) => setForm({ ...form, foto_url: url })}
              />

              <InputDaftarTeks
                label="Keunggulan Produk & Keterangan Pemesanan"
                keterangan="Tambahkan poin keunggulan produk satu per satu."
                nilai={form.keunggulan}
                onChange={(keunggulan) => setForm({ ...form, keunggulan })}
                placeholder="Contoh: Bahan baku alami tanpa pengawet"
                labelTambah="Tambah keunggulan"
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
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Produk UMKM'}</span>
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
          <p className="kicker-editorial">Potensi Ekonomi Warga</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Katalog UMKM Unggulan ({daftar.length})
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola produk kuliner, kerajinan anyaman, dan hasil tani warga desa.
          </p>
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:self-auto"
        >
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tambah Produk UMKM</span>
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat daftar produk UMKM...
        </div>
      ) : daftar.length === 0 ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Belum ada data produk UMKM.
        </div>
      ) : (
        <div className="space-y-4">
          <CariAdminBar
            nilai={kataCari}
            onChange={setKataCari}
            placeholder="Cari nama produk, kategori, pelaku usaha, atau dusun..."
            labelAria="Cari produk UMKM"
            jumlahHasil={daftarTersaring.length}
            jumlahTotal={daftar.length}
            satuan="produk UMKM"
          />

          <BilahSeleksiMassal
            jumlahTerpilih={seleksi.jumlahTerpilih}
            jumlahTampil={halaman.item.length}
            jumlahTersaring={daftarTersaring.length}
            satuan="produk UMKM"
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
              <p>Tidak ada produk UMKM yang cocok dengan pencarian Anda.</p>
              <button
                type="button"
                onClick={() => setKataCari('')}
                className="inline-flex min-h-[38px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {halaman.item.map((item) => {
                const terpilih = seleksi.apakahTerpilih(item.id);
                return (
                <article
                  key={item.id}
                  className={`card-surface flex flex-col justify-between gap-3 rounded-md p-4 transition-colors ${
                    terpilih ? 'border-primary ring-2 ring-primary/30' : ''
                  }`}
                >
              <div className="flex items-start gap-3">
                <CheckboxItemAdmin
                  checked={terpilih}
                  onChange={() => seleksi.toggleItem(item.id)}
                  labelAria={`Pilih produk UMKM ${item.nama_produk}`}
                  className="mt-0.5"
                />
                {item.foto_url && (
                  <img
                    src={item.foto_url}
                    alt=""
                    className="h-18 w-20 shrink-0 rounded border border-border-subtle object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded border px-2 py-0.5 font-bold uppercase ${
                        item.aktif
                          ? 'border-status-success-border bg-status-success-bg text-status-success-text'
                          : 'border-border-subtle bg-surface-subtle text-content-muted'
                      }`}
                    >
                      {item.aktif ? 'Aktif' : 'Disembunyikan'}
                    </span>
                    <span className="font-semibold text-primary-text">
                      {item.kategori}
                    </span>
                  </div>
                  <h3 className="mt-1 font-sans text-base font-bold text-content">
                    {item.nama_produk}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-accent-text">
                    {item.kisaran_harga}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-content-muted">
                    {item.pelaku_usaha} &bull; {item.dusun}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border-subtle pt-3">
                <button
                  type="button"
                  onClick={() => bukaEdit(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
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
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-1.5 text-xs font-semibold text-status-error-text hover:opacity-90"
                >
                  <FontAwesomeIcon
                    icon={faTrash}
                    className="h-3 w-3"
                    aria-hidden="true"
                  />
                  <span>Hapus</span>
                </button>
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
        labelItem="produk UMKM"
        labelNavigasi="Navigasi halaman daftar produk UMKM"
      />

      <DialogKonfirmasiHapus
        terbuka={targetHapus !== null}
        judulItem={targetHapus?.nama_produk ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setTargetHapus(null)}
        onKonfirmasi={() => void konfirmasiHapus()}
      />

      <DialogKonfirmasiHapus
        terbuka={konfirmasiHapusMassal}
        judulItem={`${seleksi.jumlahTerpilih} produk UMKM terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setKonfirmasiHapusMassal(false)}
        onKonfirmasi={() => void jalankanHapusMassal()}
      />
    </div>
  );
}
