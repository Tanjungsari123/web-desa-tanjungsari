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
import type { BeritaItem } from '../../lib/types';
import { formatTanggalIndonesia } from '../../lib/berita';
import {
  ekstrakTeksPolosBerita,
  sanitasiHtmlBerita,
} from '../../lib/formatBerita';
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
import EditorTeksBeritaAdmin from './EditorTeksBeritaAdmin';
import {
  DialogKonfirmasiHapus,
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';
import UnggahFotoAdmin from './UnggahFotoAdmin';

interface FormBeritaState {
  id: number | null;
  judul: string;
  isi: string;
  gambar_url: string | null;
  terbit: boolean;
  tanggal: string;
}

function tanggalHariIniIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const FORM_AWAL: FormBeritaState = {
  id: null,
  judul: '',
  isi: '',
  gambar_url: null,
  terbit: true,
  tanggal: tanggalHariIniIso(),
};

export default function PanelBeritaAdmin() {
  const [daftar, setDaftar] = useState<BeritaItem[]>([]);
  const [kataCari, setKataCari] = useState('');
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [modeForm, setModeForm] = useState(false);
  const [form, setForm] = useState<FormBeritaState>(FORM_AWAL);
  const [kunciEditor, setKunciEditor] = useState<string>('baru-0');
  const [targetHapus, setTargetHapus] = useState<BeritaItem | null>(null);
  const [konfirmasiHapusMassal, setKonfirmasiHapusMassal] = useState(false);
  const [memprosesMassal, setMemprosesMassal] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatDaftar = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const { data, error } = await client
        .from('berita')
        .select('id, judul, isi, gambar_url, terbit, dibuat_pada')
        .order('dibuat_pada', { ascending: false });

      if (error) throw error;

      setDaftar(
        (data ?? []).map((b) => ({
          id: Number(b.id),
          judul: String(b.judul ?? ''),
          isi: String(b.isi ?? ''),
          gambar_url: b.gambar_url ? String(b.gambar_url) : null,
          terbit: Boolean(b.terbit),
          dibuat_pada: String(b.dibuat_pada ?? ''),
        })),
      );
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatDaftar();
  }, [muatDaftar]);

  const daftarTersaring = useMemo(() => {
    const kueri = kataCari.trim().toLowerCase();
    if (!kueri) return daftar;
    return daftar.filter((item) => {
      const status = item.terbit ? 'terbit' : 'draf';
      return (
        item.judul.toLowerCase().includes(kueri) ||
        ekstrakTeksPolosBerita(item.isi).toLowerCase().includes(kueri) ||
        status.includes(kueri)
      );
    });
  }, [daftar, kataCari]);

  const halaman = usePaginasi(daftarTersaring, kataCari);
  const seleksi = useSeleksiMassal(daftar, halaman.item, daftarTersaring);

  const bukaTambah = () => {
    setNotifikasi(null);
    setForm({ ...FORM_AWAL, tanggal: tanggalHariIniIso() });
    setKunciEditor(`baru-${Date.now()}`);
    setModeForm(true);
  };

  const bukaEdit = (item: BeritaItem) => {
    setNotifikasi(null);
    const tgl = item.dibuat_pada
      ? item.dibuat_pada.slice(0, 10)
      : tanggalHariIniIso();
    setForm({
      id: item.id,
      judul: item.judul,
      isi: item.isi,
      gambar_url: item.gambar_url,
      terbit: item.terbit,
      tanggal: tgl,
    });
    setKunciEditor(`edit-${item.id}-${Date.now()}`);
    setModeForm(true);
  };

  const simpanBerita = async (event: React.FormEvent) => {
    event.preventDefault();
    const teksPolos = ekstrakTeksPolosBerita(form.isi);
    if (!form.judul.trim() || !teksPolos) {
      setNotifikasi({
        jenis: 'gagal',
        teks: 'Judul dan isi pengumuman wajib diisi.',
      });
      return;
    }

    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const muatan = {
        judul: form.judul.trim(),
        isi: sanitasiHtmlBerita(form.isi),
        gambar_url: form.gambar_url,
        terbit: form.terbit,
        dibuat_pada: `${form.tanggal || tanggalHariIniIso()}T08:00:00+07:00`,
      };

      if (form.id) {
        const { error } = await client
          .from('berita')
          .update(muatan)
          .eq('id', form.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('berita').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatDaftar();
      setModeForm(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: form.id
          ? 'Perubahan berita berhasil disimpan.'
          : 'Berita baru berhasil ditambahkan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  const ubahStatusTerbitCepat = async (item: BeritaItem) => {
    try {
      const client = await getSupabaseClient();
      const statusBaru = !item.terbit;
      const { error } = await client
        .from('berita')
        .update({ terbit: statusBaru })
        .eq('id', item.id);
      if (error) throw error;

      hapusSemuaCachePublik();
      await muatDaftar();
      setNotifikasi({
        jenis: 'berhasil',
        teks: statusBaru
          ? `"${item.judul}" sekarang tampil di halaman publik.`
          : `"${item.judul}" disimpan sebagai draf dan disembunyikan dari publik.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    }
  };

  const ubahStatusTerbitMassal = async (statusBaru: boolean) => {
    if (seleksi.jumlahTerpilih === 0) return;
    setMemprosesMassal(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const jumlah = seleksi.jumlahTerpilih;
      const { error } = await client
        .from('berita')
        .update({ terbit: statusBaru })
        .in('id', seleksi.idTerpilih);
      if (error) throw error;

      hapusSemuaCachePublik();
      seleksi.bersihkanSeleksi();
      await muatDaftar();
      setNotifikasi({
        jenis: 'berhasil',
        teks: statusBaru
          ? `${jumlah} berita terpilih berhasil diterbitkan ke halaman publik.`
          : `${jumlah} berita terpilih berhasil disimpan sebagai draf.`,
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
      const daftarFoto = seleksi.itemTerpilih.map((b) => b.gambar_url);
      const daftarId = [...seleksi.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('berita')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      await hapusBanyakFotoMediaDesa(daftarFoto);
      hapusSemuaCachePublik();
      setKonfirmasiHapusMassal(false);
      seleksi.bersihkanSeleksi();
      await muatDaftar();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} berita berhasil dihapus secara permanen.`,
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
        .from('berita')
        .delete()
        .eq('id', targetHapus.id);
      if (error) throw error;

      await hapusFotoLamaMediaDesa(targetHapus.gambar_url);
      hapusSemuaCachePublik();
      setTargetHapus(null);
      await muatDaftar();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Berita berhasil dihapus.',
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
            <p className="kicker-editorial">Formulir Berita &amp; Pengumuman</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {form.id ? 'Edit Berita / Pengumuman' : 'Tulis Berita Baru'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeForm(false)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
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
          onSubmit={(e) => void simpanBerita(e)}
          className="card-surface space-y-5 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="judul-berita-admin"
                  className="block text-sm font-bold text-content"
                >
                  Judul Berita atau Pengumuman *
                </label>
                <input
                  id="judul-berita-admin"
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  placeholder="Contoh: Jadwal Posyandu Balita Bulan Januari"
                  className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-base text-content focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="tanggal-berita-admin"
                    className="block text-sm font-bold text-content"
                  >
                    Tanggal Pengumuman
                  </label>
                  <input
                    id="tanggal-berita-admin"
                    type="date"
                    value={form.tanggal}
                    onChange={(e) =>
                      setForm({ ...form, tanggal: e.target.value })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="status-berita-admin"
                    className="block text-sm font-bold text-content"
                  >
                    Status Tayang
                  </label>
                  <select
                    id="status-berita-admin"
                    value={form.terbit ? 'terbit' : 'draf'}
                    onChange={(e) =>
                      setForm({ ...form, terbit: e.target.value === 'terbit' })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm font-semibold text-content focus:border-primary"
                  >
                    <option value="terbit">
                      Terbitkan (Langsung tampil ke warga)
                    </option>
                    <option value="draf">
                      Simpan sebagai Draf (Hanya di Admin)
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <UnggahFotoAdmin
              label="Foto Kegiatan / Ilustrasi Berita"
              folder="berita"
              fotoUrl={form.gambar_url}
              onChange={(url) => setForm({ ...form, gambar_url: url })}
            />
          </div>

          <div className="space-y-1.5">
            <p className="block text-sm font-bold text-content">
              Isi Berita Lengkap *
            </p>
            <EditorTeksBeritaAdmin
              kunciReset={kunciEditor}
              nilai={form.isi}
              onChange={(isiBaru) => setForm((lama) => ({ ...lama, isi: isiBaru }))}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModeForm(false)}
              disabled={menyimpan}
              className="inline-flex min-h-[44px] items-center rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content transition-colors hover:bg-surface-subtle"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="inline-flex min-h-[44px] items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              <FontAwesomeIcon
                icon={faFloppyDisk}
                className="h-4 w-4"
                aria-hidden="true"
              />
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Berita'}</span>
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
          <p className="kicker-editorial">Informasi Publik</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Berita &amp; Pengumuman ({daftar.length})
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola kabar kegiatan desa, pengumuman warga, serta artikel draf.
          </p>
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:self-auto"
        >
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tulis Berita Baru</span>
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat daftar berita dari database...
        </div>
      ) : daftar.length === 0 ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Belum ada berita atau pengumuman. Klik tombol{' '}
          <strong>Tulis Berita Baru</strong> untuk menambahkan.
        </div>
      ) : (
        <div className="space-y-4">
          <CariAdminBar
            nilai={kataCari}
            onChange={setKataCari}
            placeholder="Cari judul, isi, atau status (terbit/draf)..."
            labelAria="Cari berita atau pengumuman"
            jumlahHasil={daftarTersaring.length}
            jumlahTotal={daftar.length}
            satuan="berita"
          />

          <BilahSeleksiMassal
            jumlahTerpilih={seleksi.jumlahTerpilih}
            jumlahTampil={halaman.item.length}
            jumlahTersaring={daftarTersaring.length}
            satuan="berita"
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
                label: 'Terbitkan',
                ikon: faEye,
                onClick: () => void ubahStatusTerbitMassal(true),
              },
              {
                label: 'Jadikan Draf',
                ikon: faEyeSlash,
                onClick: () => void ubahStatusTerbitMassal(false),
              },
            ]}
          />

          {daftarTersaring.length === 0 ? (
            <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
              <p>Tidak ada berita yang cocok dengan pencarian Anda.</p>
              <button
                type="button"
                onClick={() => setKataCari('')}
                className="inline-flex min-h-[38px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {halaman.item.map((item) => {
                const terpilih = seleksi.apakahTerpilih(item.id);
                return (
                <article
                  key={item.id}
                  className={`card-surface flex flex-col justify-between gap-4 rounded-md p-4 transition-colors sm:flex-row sm:items-center sm:p-5 ${
                    terpilih ? 'border-primary ring-2 ring-primary/30' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <CheckboxItemAdmin
                      checked={terpilih}
                      onChange={() => seleksi.toggleItem(item.id)}
                      labelAria={`Pilih berita ${item.judul}`}
                      className="mt-0.5"
                    />
                    {item.gambar_url && (
                      <img
                        src={item.gambar_url}
                        alt=""
                        className="hidden h-16 w-24 shrink-0 rounded border border-border-subtle object-cover sm:block"
                      />
                    )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded border px-2 py-0.5 font-bold uppercase ${
                        item.terbit
                          ? 'border-status-success-border bg-status-success-bg text-status-success-text'
                          : 'border-status-warning-border bg-status-warning-bg text-status-warning-text'
                      }`}
                    >
                      {item.terbit ? 'Terbit' : 'Draf'}
                    </span>
                    <span className="text-content-muted">
                      {formatTanggalIndonesia(item.dibuat_pada)}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-sans text-base font-bold leading-snug text-content">
                    {item.judul}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-content-muted sm:text-sm">
                    {ekstrakTeksPolosBerita(item.isi)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border-subtle pt-3 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => void ubahStatusTerbitCepat(item)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-content transition-colors hover:border-border-strong hover:bg-surface-subtle"
                >
                  <FontAwesomeIcon
                    icon={item.terbit ? faEyeSlash : faEye}
                    className="h-3.5 w-3.5 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>{item.terbit ? 'Jadikan Draf' : 'Terbitkan'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => bukaEdit(item)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content transition-colors hover:bg-surface-subtle"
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
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-status-error-border bg-status-error-bg px-3 py-1.5 text-xs font-semibold text-status-error-text transition-opacity hover:opacity-90"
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
        labelItem="berita & pengumuman"
        labelNavigasi="Navigasi halaman daftar berita"
      />

      <DialogKonfirmasiHapus
        terbuka={targetHapus !== null}
        judulItem={targetHapus?.judul ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setTargetHapus(null)}
        onKonfirmasi={() => void konfirmasiHapus()}
      />

      <DialogKonfirmasiHapus
        terbuka={konfirmasiHapusMassal}
        judulItem={`${seleksi.jumlahTerpilih} berita & pengumuman terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setKonfirmasiHapusMassal(false)}
        onKonfirmasi={() => void jalankanHapusMassal()}
      />
    </div>
  );
}
