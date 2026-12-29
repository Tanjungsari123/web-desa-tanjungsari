import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowsRotate,
  faFloppyDisk,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type {
  RincianKategoriStatistik,
  SebaranDusunStatistik,
} from '../../lib/types';
import { getSupabaseClient, hapusSemuaCachePublik } from '../../lib/supabase';
import { terjemahkanGalatAdmin } from '../../lib/admin';
import {
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';

interface FormStatistikState {
  jumlah_penduduk: number;
  jumlah_kk: number;
  jumlah_dusun: number;
  jumlah_rw: number;
  luas_wilayah_ha: number;
  terakhir_diperbarui: string;
  keterangan: string;
  laki_laki: number;
  perempuan: number;
  sebaran_dusun: SebaranDusunStatistik[];
  kelompok_usia: RincianKategoriStatistik[];
  tingkat_pendidikan: RincianKategoriStatistik[];
  pekerjaan_utama: RincianKategoriStatistik[];
}

const FORM_AWAL: FormStatistikState = {
  jumlah_penduduk: 0,
  jumlah_kk: 0,
  jumlah_dusun: 4,
  jumlah_rw: 0,
  luas_wilayah_ha: 407.74,
  terakhir_diperbarui: '',
  keterangan: '',
  laki_laki: 0,
  perempuan: 0,
  sebaran_dusun: [{ dusun: 'Dusun I', penduduk: 0, kk: 0, rw: 0 }],
  kelompok_usia: [{ label: '', jumlah: 0, keterangan: '' }],
  tingkat_pendidikan: [{ label: '', jumlah: 0 }],
  pekerjaan_utama: [{ label: '', jumlah: 0 }],
};

function formatAngka(nilai: number): string {
  return nilai.toLocaleString('id-ID');
}

interface EditorKategoriProps {
  judul: string;
  keterangan: string;
  tampilkanKeteranganBaris?: boolean;
  daftar: RincianKategoriStatistik[];
  onChange: (baru: RincianKategoriStatistik[]) => void;
  labelTambah: string;
  placeholderLabel: string;
}

function EditorRincianKategori({
  judul,
  keterangan,
  tampilkanKeteranganBaris = false,
  daftar,
  onChange,
  labelTambah,
  placeholderLabel,
}: EditorKategoriProps) {
  const barisAman =
    daftar.length > 0 ? daftar : [{ label: '', jumlah: 0, keterangan: '' }];
  const totalKategori = barisAman.reduce(
    (sum, item) => sum + (Number(item.jumlah) || 0),
    0,
  );

  const ubahBaris = (
    indeks: number,
    kolom: keyof RincianKategoriStatistik,
    nilai: string | number,
  ) => {
    const salinan = [...barisAman];
    salinan[indeks] = { ...salinan[indeks], [kolom]: nilai };
    onChange(salinan);
  };

  const tambahBaris = () => {
    onChange([...barisAman, { label: '', jumlah: 0, keterangan: '' }]);
  };

  const hapusBaris = (indeks: number) => {
    if (barisAman.length <= 1) {
      onChange([{ label: '', jumlah: 0, keterangan: '' }]);
      return;
    }
    onChange(barisAman.filter((_, idx) => idx !== indeks));
  };

  return (
    <section className="card-surface flex h-full flex-col gap-4 rounded-md p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-sans text-base font-bold text-content">{judul}</h3>
          <p className="text-xs text-content-muted">{keterangan}</p>
        </div>
        <p className="text-xs font-bold text-primary-text">
          Total rincian: {formatAngka(totalKategori)} jiwa
        </p>
      </div>

      <div className="space-y-2.5">
        {barisAman.map((baris, indeks) => (
          <div
            key={indeks}
            className="grid grid-cols-1 gap-2 rounded border border-border-subtle bg-surface-subtle p-3 sm:grid-cols-12 sm:items-center"
          >
            <div
              className={
                tampilkanKeteranganBaris ? 'sm:col-span-5' : 'sm:col-span-7'
              }
            >
              <input
                type="text"
                value={baris.label}
                onChange={(e) => ubahBaris(indeks, 'label', e.target.value)}
                placeholder={placeholderLabel}
                aria-label={`${judul} label baris ${indeks + 1}`}
                className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
              />
            </div>

            <div className="sm:col-span-3">
              <input
                type="number"
                min={0}
                value={baris.jumlah}
                onChange={(e) =>
                  ubahBaris(
                    indeks,
                    'jumlah',
                    Math.max(0, Number(e.target.value) || 0),
                  )
                }
                placeholder="Jumlah"
                aria-label={`${judul} jumlah baris ${indeks + 1}`}
                className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
              />
            </div>

            {tampilkanKeteranganBaris && (
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={baris.keterangan ?? ''}
                  onChange={(e) =>
                    ubahBaris(indeks, 'keterangan', e.target.value)
                  }
                  placeholder="Keterangan singkat"
                  aria-label={`${judul} keterangan baris ${indeks + 1}`}
                  className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                />
              </div>
            )}

            <div
              className={`flex justify-end ${
                tampilkanKeteranganBaris ? 'sm:col-span-1' : 'sm:col-span-2'
              }`}
            >
              <button
                type="button"
                onClick={() => hapusBaris(indeks)}
                aria-label={`Hapus baris ${indeks + 1}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-border-subtle bg-surface text-content-muted transition-colors hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-text"
              >
                <FontAwesomeIcon
                  icon={faTrash}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-2">
        <button
          type="button"
          onClick={tambahBaris}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
        >
          <FontAwesomeIcon
            icon={faPlus}
            className="h-3 w-3 text-primary-text"
            aria-hidden="true"
          />
          <span>{labelTambah}</span>
        </button>
      </div>
    </section>
  );
}

export default function PanelStatistikAdmin() {
  const [form, setForm] = useState<FormStatistikState>(FORM_AWAL);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatStatistik = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const { data, error } = await client
        .from('statistik_desa')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const gender = (data.gender as {
          laki_laki?: number;
          perempuan?: number;
        } | null) ?? { laki_laki: 0, perempuan: 0 };

        const dusun = Array.isArray(data.sebaran_dusun)
          ? (data.sebaran_dusun as SebaranDusunStatistik[])
          : [];
        const usia = Array.isArray(data.kelompok_usia)
          ? (data.kelompok_usia as RincianKategoriStatistik[])
          : [];
        const pendidikan = Array.isArray(data.tingkat_pendidikan)
          ? (data.tingkat_pendidikan as RincianKategoriStatistik[])
          : [];
        const pekerjaan = Array.isArray(data.pekerjaan_utama)
          ? (data.pekerjaan_utama as RincianKategoriStatistik[])
          : [];

        setForm({
          jumlah_penduduk: Number(data.jumlah_penduduk ?? 0),
          jumlah_kk: Number(data.jumlah_kk ?? 0),
          jumlah_dusun: Number(data.jumlah_dusun ?? 0),
          jumlah_rw: Number(data.jumlah_rw ?? 0),
          luas_wilayah_ha: Number(data.luas_wilayah_ha ?? 407.74),
          terakhir_diperbarui: String(data.terakhir_diperbarui ?? ''),
          keterangan: String(data.keterangan ?? ''),
          laki_laki: Number(gender.laki_laki ?? 0),
          perempuan: Number(gender.perempuan ?? 0),
          sebaran_dusun:
            dusun.length > 0
              ? dusun
              : [{ dusun: 'Dusun I', penduduk: 0, kk: 0, rw: 0 }],
          kelompok_usia:
            usia.length > 0
              ? usia
              : [{ label: '', jumlah: 0, keterangan: '' }],
          tingkat_pendidikan:
            pendidikan.length > 0 ? pendidikan : [{ label: '', jumlah: 0 }],
          pekerjaan_utama:
            pekerjaan.length > 0 ? pekerjaan : [{ label: '', jumlah: 0 }],
        });
      }
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatStatistik();
  }, [muatStatistik]);

  const totalGender =
    (Number(form.laki_laki) || 0) + (Number(form.perempuan) || 0);
  const selisihGender = totalGender - (Number(form.jumlah_penduduk) || 0);

  const totalPendudukDusun = form.sebaran_dusun.reduce(
    (sum, d) => sum + (Number(d.penduduk) || 0),
    0,
  );
  const totalKkDusun = form.sebaran_dusun.reduce(
    (sum, d) => sum + (Number(d.kk) || 0),
    0,
  );
  const totalRwDusun = form.sebaran_dusun.reduce(
    (sum, d) => sum + (Number(d.rw) || 0),
    0,
  );
  const selisihPendudukDusun =
    totalPendudukDusun - (Number(form.jumlah_penduduk) || 0);

  const samakanDariGender = () => {
    setForm((lama) => ({
      ...lama,
      jumlah_penduduk:
        (Number(lama.laki_laki) || 0) + (Number(lama.perempuan) || 0),
    }));
  };

  const samakanDariDusun = () => {
    const barisValid = form.sebaran_dusun.filter((d) => d.dusun.trim() !== '');
    setForm((lama) => ({
      ...lama,
      jumlah_penduduk: totalPendudukDusun,
      jumlah_kk: totalKkDusun,
      jumlah_dusun: barisValid.length || lama.jumlah_dusun,
      jumlah_rw: totalRwDusun,
    }));
  };

  const ubahDusun = (
    indeks: number,
    kolom: keyof SebaranDusunStatistik,
    nilai: string | number,
  ) => {
    const salinan = [...form.sebaran_dusun];
    salinan[indeks] = { ...salinan[indeks], [kolom]: nilai };
    setForm({ ...form, sebaran_dusun: salinan });
  };

  const tambahDusun = () => {
    setForm({
      ...form,
      sebaran_dusun: [
        ...form.sebaran_dusun,
        {
          dusun: `Dusun ${form.sebaran_dusun.length + 1}`,
          penduduk: 0,
          kk: 0,
          rw: 0,
        },
      ],
    });
  };

  const hapusDusun = (indeks: number) => {
    if (form.sebaran_dusun.length <= 1) {
      setForm({
        ...form,
        sebaran_dusun: [{ dusun: 'Dusun I', penduduk: 0, kk: 0, rw: 0 }],
      });
      return;
    }
    setForm({
      ...form,
      sebaran_dusun: form.sebaran_dusun.filter((_, idx) => idx !== indeks),
    });
  };

  const simpanStatistik = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);

    try {
      const client = await getSupabaseClient();
      const bersihkanKategori = (daftar: RincianKategoriStatistik[]) =>
        daftar
          .filter((item) => item.label.trim().length > 0)
          .map((item) => ({
            label: item.label.trim(),
            jumlah: Math.max(0, Number(item.jumlah) || 0),
            ...(item.keterangan && item.keterangan.trim()
              ? { keterangan: item.keterangan.trim() }
              : {}),
          }));

      const dusunBersih = form.sebaran_dusun
        .filter((d) => d.dusun.trim().length > 0)
        .map((d) => ({
          dusun: d.dusun.trim(),
          penduduk: Math.max(0, Number(d.penduduk) || 0),
          kk: Math.max(0, Number(d.kk) || 0),
          rw: Math.max(0, Number(d.rw) || 0),
        }));

      const { error } = await client.from('statistik_desa').upsert({
        id: 1,
        jumlah_penduduk: Math.max(0, Number(form.jumlah_penduduk) || 0),
        jumlah_kk: Math.max(0, Number(form.jumlah_kk) || 0),
        jumlah_dusun: Math.max(0, Number(form.jumlah_dusun) || 0),
        jumlah_rw: Math.max(0, Number(form.jumlah_rw) || 0),
        luas_wilayah_ha: Math.max(0, Number(form.luas_wilayah_ha) || 0),
        terakhir_diperbarui: form.terakhir_diperbarui.trim() || null,
        keterangan: form.keterangan.trim() || null,
        gender: {
          laki_laki: Math.max(0, Number(form.laki_laki) || 0),
          perempuan: Math.max(0, Number(form.perempuan) || 0),
        },
        sebaran_dusun: dusunBersih,
        kelompok_usia: bersihkanKategori(form.kelompok_usia),
        tingkat_pendidikan: bersihkanKategori(form.tingkat_pendidikan),
        pekerjaan_utama: bersihkanKategori(form.pekerjaan_utama),
      });

      if (error) throw error;

      hapusSemuaCachePublik();
      await muatStatistik();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Data statistik kependudukan dan grafik desa berhasil disimpan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  if (memuat) {
    return (
      <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
        Memuat data statistik kependudukan desa...
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void simpanStatistik(e)} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="kicker-editorial">Demografi Agregat</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Statistik &amp; Grafik Desa
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Hanya memuat rekap jumlah agregat penduduk (tanpa NIK atau data
            pribadi warga). Anda tetap dapat menyimpan pembaruan bertahap.
          </p>
        </div>

        <button
          type="submit"
          disabled={menyimpan}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60 sm:self-auto"
        >
          <FontAwesomeIcon
            icon={faFloppyDisk}
            className="h-4 w-4"
            aria-hidden="true"
          />
          <span>{menyimpan ? 'Menyimpan...' : 'Simpan Statistik'}</span>
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {/* Baris 1 (2 Kolom): Ringkasan Angka Utama (Kiri) + Komposisi Gender (Kanan) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-stretch">
      {/* 1. Ringkasan Angka Utama */}
      <section className="card-surface flex h-full flex-col justify-between gap-4 rounded-md p-5 sm:p-6 xl:col-span-7">
        <h3 className="font-sans text-base font-bold text-content">
          1. Ringkasan Angka Utama (Beranda &amp; Kepala Statistik)
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="stat-penduduk"
              className="block text-xs font-bold text-content uppercase"
            >
              Total Penduduk (Jiwa)
            </label>
            <input
              id="stat-penduduk"
              type="number"
              min={0}
              value={form.jumlah_penduduk}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlah_penduduk: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-kk"
              className="block text-xs font-bold text-content uppercase"
            >
              Kepala Keluarga (KK)
            </label>
            <input
              id="stat-kk"
              type="number"
              min={0}
              value={form.jumlah_kk}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlah_kk: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-dusun"
              className="block text-xs font-bold text-content uppercase"
            >
              Jumlah Dusun
            </label>
            <input
              id="stat-dusun"
              type="number"
              min={0}
              value={form.jumlah_dusun}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlah_dusun: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-rw"
              className="block text-xs font-bold text-content uppercase"
            >
              Jumlah RW
            </label>
            <input
              id="stat-rw"
              type="number"
              min={0}
              value={form.jumlah_rw}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlah_rw: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-luas"
              className="block text-xs font-bold text-content uppercase"
            >
              Luas Wilayah (Ha)
            </label>
            <input
              id="stat-luas"
              type="number"
              min={0}
              step="0.01"
              value={form.luas_wilayah_ha}
              onChange={(e) =>
                setForm({
                  ...form,
                  luas_wilayah_ha: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-content focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stat-periode"
              className="block text-sm font-bold text-content"
            >
              Periode / Tanggal Pembaruan Data
            </label>
            <input
              id="stat-periode"
              type="text"
              value={form.terakhir_diperbarui}
              onChange={(e) =>
                setForm({ ...form, terakhir_diperbarui: e.target.value })
              }
              placeholder="Contoh: Semester II 2026"
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-ket"
              className="block text-sm font-bold text-content"
            >
              Catatan Sumber Data
            </label>
            <input
              id="stat-ket"
              type="text"
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Contoh: Rekapitulasi Buku Induk Penduduk Desa Tanjungsari"
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
            />
          </div>
        </div>
      </section>

      {/* 2. Komposisi Jenis Kelamin */}
      <section className="card-surface flex h-full flex-col gap-4 rounded-md p-5 sm:p-6 xl:col-span-5">
        <h3 className="font-sans text-base font-bold text-content">
          2. Komposisi Jenis Kelamin (Grafik Donut)
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stat-laki"
              className="block text-sm font-bold text-content"
            >
              Penduduk Laki-laki (Jiwa)
            </label>
            <input
              id="stat-laki"
              type="number"
              min={0}
              value={form.laki_laki}
              onChange={(e) =>
                setForm({
                  ...form,
                  laki_laki: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="stat-perempuan"
              className="block text-sm font-bold text-content"
            >
              Penduduk Perempuan (Jiwa)
            </label>
            <input
              id="stat-perempuan"
              type="number"
              min={0}
              value={form.perempuan}
              onChange={(e) =>
                setForm({
                  ...form,
                  perempuan: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
            />
          </div>
        </div>

        <div
          className={`mt-auto flex flex-col gap-2.5 rounded border p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between ${
            selisihGender === 0
              ? 'border-status-success-border bg-status-success-bg text-status-success-text'
              : 'border-status-warning-border bg-status-warning-bg text-status-warning-text'
          }`}
        >
          <p className="font-medium leading-relaxed">
            Jumlah Laki-laki + Perempuan:{' '}
            <strong>{formatAngka(totalGender)} jiwa</strong>{' '}
            {selisihGender === 0
              ? '(Sudah sesuai dengan Total Penduduk).'
              : `(Selisih ${selisihGender > 0 ? '+' : ''}${formatAngka(selisihGender)} jiwa dibanding Total Penduduk ${formatAngka(form.jumlah_penduduk)}).`}
          </p>

          {selisihGender !== 0 && (
            <button
              type="button"
              onClick={samakanDariGender}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 self-start rounded border border-current bg-surface px-3 py-1 font-bold text-content hover:bg-surface-subtle sm:self-auto"
            >
              <FontAwesomeIcon
                icon={faArrowsRotate}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
              <span>Samakan total penduduk dari Gender</span>
            </button>
          )}
        </div>
      </section>
      </div>

      {/* Baris 2 (2 Kolom): Sebaran Dusun (Kiri) + Struktur Kelompok Usia (Kanan) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-stretch">
      {/* 3. Sebaran Penduduk per Dusun */}
      <section className="card-surface flex h-full flex-col gap-4 rounded-md p-5 sm:p-6">
        <div>
          <h3 className="font-sans text-base font-bold text-content">
            3. Sebaran Penduduk, KK, &amp; RW per Dusun
          </h3>
          <p className="text-xs text-content-muted">
            Rincian warga di setiap dusun wilayah Desa Tanjungsari.
          </p>
        </div>

        <div className="hidden grid-cols-12 gap-2 px-3 text-xs font-bold text-content-muted uppercase sm:grid">
          <span className="col-span-4">Nama Dusun</span>
          <span className="col-span-3">Penduduk (Jiwa)</span>
          <span className="col-span-2">Jumlah KK</span>
          <span className="col-span-2">Jumlah RW</span>
          <span className="col-span-1 text-right">Aksi</span>
        </div>

        <div className="space-y-2.5">
          {form.sebaran_dusun.map((baris, indeks) => (
            <div
              key={indeks}
              className="grid grid-cols-1 gap-2 rounded border border-border-subtle bg-surface-subtle p-3 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-content-muted sm:hidden">
                  Nama Dusun
                </label>
                <input
                  type="text"
                  value={baris.dusun}
                  onChange={(e) => ubahDusun(indeks, 'dusun', e.target.value)}
                  placeholder="Contoh: Dusun I"
                  aria-label={`Nama dusun baris ${indeks + 1}`}
                  className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-content-muted sm:hidden">
                  Penduduk (Jiwa)
                </label>
                <input
                  type="number"
                  min={0}
                  value={baris.penduduk}
                  onChange={(e) =>
                    ubahDusun(
                      indeks,
                      'penduduk',
                      Math.max(0, Number(e.target.value) || 0),
                    )
                  }
                  aria-label={`Penduduk dusun baris ${indeks + 1}`}
                  className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-content-muted sm:hidden">
                  Jumlah KK
                </label>
                <input
                  type="number"
                  min={0}
                  value={baris.kk}
                  onChange={(e) =>
                    ubahDusun(
                      indeks,
                      'kk',
                      Math.max(0, Number(e.target.value) || 0),
                    )
                  }
                  aria-label={`KK dusun baris ${indeks + 1}`}
                  className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-content-muted sm:hidden">
                  Jumlah RW
                </label>
                <input
                  type="number"
                  min={0}
                  value={baris.rw}
                  onChange={(e) =>
                    ubahDusun(
                      indeks,
                      'rw',
                      Math.max(0, Number(e.target.value) || 0),
                    )
                  }
                  aria-label={`RW dusun baris ${indeks + 1}`}
                  className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => hapusDusun(indeks)}
                  aria-label={`Hapus dusun baris ${indeks + 1}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded border border-border-subtle bg-surface text-content-muted transition-colors hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-text"
                >
                  <FontAwesomeIcon
                    icon={faTrash}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={tambahDusun}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
            >
              <FontAwesomeIcon
                icon={faPlus}
                className="h-3 w-3 text-primary-text"
                aria-hidden="true"
              />
              <span>Tambah Dusun</span>
            </button>

            <p className="text-xs font-semibold text-content-muted">
              Rekap dusun: {formatAngka(totalPendudukDusun)} jiwa &bull;{' '}
              {formatAngka(totalKkDusun)} KK &bull; {formatAngka(totalRwDusun)} RW
            </p>
          </div>

          {selisihPendudukDusun !== 0 && (
            <div className="flex flex-col gap-2.5 rounded border border-status-warning-border bg-status-warning-bg p-3.5 text-xs text-status-warning-text sm:flex-row sm:items-center sm:justify-between">
              <p className="font-medium">
                Jumlah penduduk dari rincian dusun ({formatAngka(totalPendudukDusun)}{' '}
                jiwa) berbeda{' '}
                {selisihPendudukDusun > 0 ? '+' : ''}
                {formatAngka(selisihPendudukDusun)} jiwa dari angka Total Penduduk
                di atas.
              </p>
              <button
                type="button"
                onClick={samakanDariDusun}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 self-start rounded border border-current bg-surface px-3 py-1 font-bold text-content hover:bg-surface-subtle sm:self-auto"
              >
                <FontAwesomeIcon
                  icon={faArrowsRotate}
                  className="h-3 w-3 text-primary-text"
                  aria-hidden="true"
                />
                <span>Samakan total penduduk dari rincian dusun</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. Kelompok Usia */}
      <EditorRincianKategori
        judul="4. Struktur Kelompok Usia"
        keterangan="Distribusi umur warga dari balita hingga lansia."
        tampilkanKeteranganBaris={true}
        daftar={form.kelompok_usia}
        onChange={(kelompok_usia) => setForm({ ...form, kelompok_usia })}
        labelTambah="Tambah Kelompok Usia"
        placeholderLabel="Contoh: 0-14 Tahun"
      />
      </div>

      {/* Baris 3 (2 Kolom): Tingkat Pendidikan (Kiri) + Mata Pencaharian (Kanan) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-stretch">
      {/* 5. Tingkat Pendidikan */}
      <EditorRincianKategori
        judul="5. Tingkat Pendidikan"
        keterangan="Rekap jenjang pendidikan warga Desa Tanjungsari."
        daftar={form.tingkat_pendidikan}
        onChange={(tingkat_pendidikan) =>
          setForm({ ...form, tingkat_pendidikan })
        }
        labelTambah="Tambah Jenjang Pendidikan"
        placeholderLabel="Contoh: Tamat SLTA / Sederajat"
      />

      {/* 6. Mata Pencaharian Utama */}
      <EditorRincianKategori
        judul="6. Mata Pencaharian / Pekerjaan Utama"
        keterangan="Komposisi sektor pekerjaan warga desa."
        daftar={form.pekerjaan_utama}
        onChange={(pekerjaan_utama) => setForm({ ...form, pekerjaan_utama })}
        labelTambah="Tambah Jenis Pekerjaan"
        placeholderLabel="Contoh: Petani & Pekebun"
      />
      </div>

      <div className="flex justify-end border-t border-border-subtle pt-4">
        <button
          type="submit"
          disabled={menyimpan}
          className="inline-flex min-h-[44px] items-center gap-2 rounded bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
        >
          <FontAwesomeIcon
            icon={faFloppyDisk}
            className="h-4 w-4"
            aria-hidden="true"
          />
          <span>{menyimpan ? 'Menyimpan...' : 'Simpan Seluruh Statistik'}</span>
        </button>
      </div>
    </form>
  );
}
