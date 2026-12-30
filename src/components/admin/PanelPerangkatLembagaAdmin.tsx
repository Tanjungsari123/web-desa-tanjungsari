import { useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faFloppyDisk,
  faList,
  faPenToSquare,
  faPlus,
  faSitemap,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type {
  KategoriJabatanPerangkat,
  LembagaDesaItem,
  PengurusLembagaItem,
  PerangkatDesaItem,
} from '../../lib/types';
import {
  ambilOpsiIndukValid,
  ambilSemuaIdTurunan,
  inferKategoriDariInduk,
} from '../../lib/pohonPerangkat';
import {
  ambilInisialPerangkat,
  ambilLabelKategoriJabatan,
} from '../../lib/profil';
import { getSupabaseClient, hapusSemuaCachePublik } from '../../lib/supabase';
import {
  hapusBanyakFotoMediaDesa,
  hapusFotoLamaMediaDesa,
  terjemahkanGalatAdmin,
} from '../../lib/admin';
import { useSeleksiMassal } from '../../lib/seleksiMassal';
import BaganPerangkatDesa from '../BaganPerangkatDesa';
import ModalDetail from '../ModalDetail';
import BilahSeleksiMassal, { CheckboxItemAdmin } from './BilahSeleksiMassal';
import CariAdminBar from './CariAdminBar';
import InputDaftarTeks from './InputDaftarTeks';
import {
  DialogKonfirmasiHapus,
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';
import UnggahFotoAdmin from './UnggahFotoAdmin';

const OPSI_KATEGORI_JABATAN: Array<{
  nilai: KategoriJabatanPerangkat;
  label: string;
}> = [
  { nilai: 'kepala_desa', label: 'Pimpinan Pemerintah Desa (Kepala Desa)' },
  { nilai: 'sekretariat', label: 'Unsur Sekretariat Desa (Sekdes & Kaur)' },
  {
    nilai: 'pelaksana_teknis',
    label: 'Unsur Pelaksana Teknis (Kepala Seksi / Kasi)',
  },
  {
    nilai: 'kewilayahan',
    label: 'Unsur Pelaksana Kewilayahan (Kepala Dusun)',
  },
];

const FORM_PERANGKAT_AWAL: Omit<PerangkatDesaItem, 'id' | 'parent_id'> & {
  id: number | null;
  parent_id: number | null;
} = {
  id: null,
  parent_id: null,
  nama: '',
  jabatan: '',
  kategori_jabatan: 'sekretariat',
  masa_jabatan: 'Periode berjalan',
  tupoksi: [''],
  urutan: 1,
  foto_url: null,
};

const FORM_LEMBAGA_AWAL: Omit<LembagaDesaItem, 'id'> & {
  id: number | null;
} = {
  id: null,
  singkatan: '',
  nama_lembaga: '',
  kategori: 'Lembaga Kemasyarakatan Desa',
  deskripsi: '',
  tugas_pokok: [''],
  pengurus: [{ jabatan: 'Ketua', nama: '' }],
  jadwal_pelayanan: '',
  logo_url: null,
  urutan: 1,
};

export default function PanelPerangkatLembagaAdmin() {
  const [subTab, setSubTab] = useState<'perangkat' | 'lembaga'>('perangkat');

  const [daftarPerangkat, setDaftarPerangkat] = useState<PerangkatDesaItem[]>(
    [],
  );
  const [daftarLembaga, setDaftarLembaga] = useState<LembagaDesaItem[]>([]);
  const [kataCari, setKataCari] = useState('');
  const [fotoStrukturCetakUrl, setFotoStrukturCetakUrl] = useState<
    string | null
  >(null);
  const [menyimpanStrukturCetak, setMenyimpanStrukturCetak] = useState(false);

  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  const [tampilanPerangkat, setTampilanPerangkat] = useState<
    'pohon' | 'daftar'
  >('pohon');
  const [modalPerangkatTerbuka, setModalPerangkatTerbuka] = useState(false);
  const [formPerangkat, setFormPerangkat] = useState(FORM_PERANGKAT_AWAL);
  const [hapusPerangkatTarget, setHapusPerangkatTarget] =
    useState<PerangkatDesaItem | null>(null);

  const [modeFormLembaga, setModeFormLembaga] = useState(false);
  const [formLembaga, setFormLembaga] = useState(FORM_LEMBAGA_AWAL);
  const [hapusLembagaTarget, setHapusLembagaTarget] =
    useState<LembagaDesaItem | null>(null);
  const [hapusMassalPerangkatTerbuka, setHapusMassalPerangkatTerbuka] =
    useState(false);
  const [hapusMassalLembagaTerbuka, setHapusMassalLembagaTerbuka] =
    useState(false);

  const [menghapus, setMenghapus] = useState(false);
  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatSemua = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const [resPerangkat, resLembaga, resInfo] = await Promise.all([
        client
          .from('perangkat_desa')
          .select('*')
          .order('urutan', { ascending: true }),
        client
          .from('lembaga_desa')
          .select('*')
          .order('urutan', { ascending: true }),
        client.from('info_desa').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (resPerangkat.error) throw resPerangkat.error;
      if (resLembaga.error) throw resLembaga.error;

      const dataInfo = resInfo.data as Record<string, unknown> | null;
      setFotoStrukturCetakUrl(
        dataInfo?.foto_bagan_struktur_url
          ? String(dataInfo.foto_bagan_struktur_url)
          : null,
      );

      setDaftarPerangkat(
        (resPerangkat.data ?? []).map((b) => ({
          id: Number(b.id),
          parent_id:
            'parent_id' in b
              ? b.parent_id !== null && b.parent_id !== undefined
                ? Number(b.parent_id)
                : null
              : undefined,
          nama: String(b.nama ?? ''),
          jabatan: String(b.jabatan ?? ''),
          kategori_jabatan: b.kategori_jabatan as KategoriJabatanPerangkat,
          masa_jabatan: String(b.masa_jabatan ?? ''),
          tupoksi: Array.isArray(b.tupoksi) ? (b.tupoksi as string[]) : [],
          urutan: Number(b.urutan ?? 1),
          foto_url: b.foto_url ? String(b.foto_url) : null,
        })),
      );

      setDaftarLembaga(
        (resLembaga.data ?? []).map((b) => ({
          id: Number(b.id),
          singkatan: String(b.singkatan ?? ''),
          nama_lembaga: String(b.nama_lembaga ?? ''),
          kategori: String(b.kategori ?? ''),
          deskripsi: String(b.deskripsi ?? ''),
          tugas_pokok: Array.isArray(b.tugas_pokok)
            ? (b.tugas_pokok as string[])
            : [],
          pengurus: Array.isArray(b.pengurus)
            ? (b.pengurus as PengurusLembagaItem[])
            : [],
          jadwal_pelayanan: String(b.jadwal_pelayanan ?? ''),
          logo_url: b.logo_url ? String(b.logo_url) : null,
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
    void muatSemua();
  }, [muatSemua]);

  const perangkatTersaring = useMemo(() => {
    const kueri = kataCari.trim().toLowerCase();
    if (!kueri) return daftarPerangkat;
    return daftarPerangkat.filter(
      (item) =>
        item.nama.toLowerCase().includes(kueri) ||
        item.jabatan.toLowerCase().includes(kueri) ||
        item.masa_jabatan.toLowerCase().includes(kueri) ||
        ambilLabelKategoriJabatan(item.kategori_jabatan)
          .toLowerCase()
          .includes(kueri),
    );
  }, [daftarPerangkat, kataCari]);

  const lembagaTersaring = useMemo(() => {
    const kueri = kataCari.trim().toLowerCase();
    if (!kueri) return daftarLembaga;
    return daftarLembaga.filter(
      (item) =>
        item.singkatan.toLowerCase().includes(kueri) ||
        item.nama_lembaga.toLowerCase().includes(kueri) ||
        item.kategori.toLowerCase().includes(kueri) ||
        item.deskripsi.toLowerCase().includes(kueri) ||
        item.jadwal_pelayanan.toLowerCase().includes(kueri),
    );
  }, [daftarLembaga, kataCari]);

  const seleksiPerangkat = useSeleksiMassal(
    daftarPerangkat,
    perangkatTersaring,
    perangkatTersaring,
  );
  const seleksiLembaga = useSeleksiMassal(
    daftarLembaga,
    lembagaTersaring,
    lembagaTersaring,
  );

  const simpanFotoStrukturCetak = async (urlBaru: string | null) => {
    setFotoStrukturCetakUrl(urlBaru);
    setMenyimpanStrukturCetak(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const { error } = await client
        .from('info_desa')
        .update({ foto_bagan_struktur_url: urlBaru })
        .eq('id', 1);
      if (error) throw error;

      hapusSemuaCachePublik();
      setNotifikasi({
        jenis: 'berhasil',
        teks: urlBaru
          ? 'Foto struktur organisasi versi cetak berhasil disimpan dan tampil di halaman Perangkat Desa.'
          : 'Foto struktur organisasi versi cetak dihapus.',
      });
    } catch (err) {
      const pesanAsli = terjemahkanGalatAdmin(err);
      const pesanBantuan = pesanAsli.includes('foto_bagan_struktur_url')
        ? 'Kolom foto_bagan_struktur_url belum ada di Supabase. Jalankan berkas migrasi SQL 20261222000004 terlebih dahulu di Supabase SQL Editor.'
        : pesanAsli;
      setNotifikasi({ jenis: 'gagal', teks: pesanBantuan });
    } finally {
      setMenyimpanStrukturCetak(false);
    }
  };

  // --- Operasi Perangkat Desa (Tree Dinamis + Modal Edit) ---
  const petaPerangkatById = useMemo(() => {
    const peta = new Map<number, PerangkatDesaItem>();
    for (const item of daftarPerangkat) {
      peta.set(item.id, item);
    }
    return peta;
  }, [daftarPerangkat]);

  const opsiIndukValid = useMemo(
    () => ambilOpsiIndukValid(daftarPerangkat, formPerangkat.id),
    [daftarPerangkat, formPerangkat.id],
  );

  const apakahKolomParentAda = useMemo(
    () => daftarPerangkat.some((p) => p.parent_id !== undefined),
    [daftarPerangkat],
  );

  const bukaTambahAkar = () => {
    setNotifikasi(null);
    const jumlahAkar = daftarPerangkat.filter(
      (p) => (p.parent_id ?? null) === null,
    ).length;
    setFormPerangkat({
      ...FORM_PERANGKAT_AWAL,
      parent_id: null,
      kategori_jabatan: 'kepala_desa',
      urutan: jumlahAkar + 1,
    });
    setModalPerangkatTerbuka(true);
  };

  const bukaTambahCabang = (induk: PerangkatDesaItem) => {
    setNotifikasi(null);
    const jumlahAnak = daftarPerangkat.filter(
      (p) => p.parent_id === induk.id,
    ).length;
    setFormPerangkat({
      ...FORM_PERANGKAT_AWAL,
      parent_id: induk.id,
      kategori_jabatan: inferKategoriDariInduk(induk),
      urutan: jumlahAnak + 1,
    });
    setModalPerangkatTerbuka(true);
  };

  const bukaEditPerangkat = (item: PerangkatDesaItem) => {
    setNotifikasi(null);
    setFormPerangkat({
      ...item,
      parent_id: item.parent_id ?? null,
      tupoksi: item.tupoksi.length > 0 ? item.tupoksi : [''],
    });
    setModalPerangkatTerbuka(true);
  };

  const simpanPerangkat = async (event: React.FormEvent) => {
    event.preventDefault();
    if (formPerangkat.id !== null && formPerangkat.parent_id !== null) {
      const idTerlarang = ambilSemuaIdTurunan(
        daftarPerangkat,
        formPerangkat.id,
      );
      if (idTerlarang.has(formPerangkat.parent_id)) {
        setNotifikasi({
          jenis: 'gagal',
          teks: 'Node tidak boleh menunjuk dirinya sendiri atau bawahannya sebagai induk.',
        });
        return;
      }
    }

    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const muatan = {
        nama: formPerangkat.nama.trim(),
        jabatan: formPerangkat.jabatan.trim(),
        kategori_jabatan: formPerangkat.kategori_jabatan,
        masa_jabatan: formPerangkat.masa_jabatan.trim(),
        tupoksi: formPerangkat.tupoksi.map((t) => t.trim()).filter(Boolean),
        urutan: Number(formPerangkat.urutan) || 1,
        foto_url: formPerangkat.foto_url,
        parent_id: formPerangkat.parent_id,
      };

      if (formPerangkat.id) {
        const { error } = await client
          .from('perangkat_desa')
          .update(muatan)
          .eq('id', formPerangkat.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('perangkat_desa').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatSemua();
      setModalPerangkatTerbuka(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: formPerangkat.id
          ? 'Perubahan simpul perangkat desa berhasil disimpan.'
          : formPerangkat.parent_id
            ? 'Cabang perangkat desa baru berhasil ditambahkan.'
            : 'Simpul akar perangkat desa baru berhasil ditambahkan.',
      });
    } catch (err) {
      const pesanAsli = terjemahkanGalatAdmin(err);
      const pesanBantuan = pesanAsli.includes('parent_id')
        ? 'Kolom parent_id belum tersedia di tabel perangkat_desa Supabase. Jalankan berkas migrasi SQL 20261230000006_hirarki_pohon_perangkat_desa.sql terlebih dahulu di Supabase SQL Editor.'
        : pesanAsli;
      setNotifikasi({ jenis: 'gagal', teks: pesanBantuan });
    } finally {
      setMenyimpan(false);
    }
  };

  const konfirmasiHapusPerangkat = async () => {
    if (!hapusPerangkatTarget) return;
    setMenghapus(true);
    try {
      const client = await getSupabaseClient();

      // Naikkan cabang anak langsung ke induk di atasnya agar tidak ikut yatim/hilang
      if (apakahKolomParentAda) {
        const punyaAnak = daftarPerangkat.some(
          (p) => p.parent_id === hapusPerangkatTarget.id,
        );
        if (punyaAnak) {
          const { error: errorReparent } = await client
            .from('perangkat_desa')
            .update({ parent_id: hapusPerangkatTarget.parent_id ?? null })
            .eq('parent_id', hapusPerangkatTarget.id);
          if (errorReparent) throw errorReparent;
        }
      }

      const { error } = await client
        .from('perangkat_desa')
        .delete()
        .eq('id', hapusPerangkatTarget.id);
      if (error) throw error;

      await hapusFotoLamaMediaDesa(hapusPerangkatTarget.foto_url);
      hapusSemuaCachePublik();
      setHapusPerangkatTarget(null);
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Data perangkat desa berhasil dihapus.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  const jalankanHapusMassalPerangkat = async () => {
    if (seleksiPerangkat.jumlahTerpilih === 0) return;
    setMenghapus(true);
    try {
      const daftarFoto = seleksiPerangkat.itemTerpilih.map((p) => p.foto_url);
      const daftarId = [...seleksiPerangkat.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('perangkat_desa')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      await hapusBanyakFotoMediaDesa(daftarFoto);
      hapusSemuaCachePublik();
      setHapusMassalPerangkatTerbuka(false);
      seleksiPerangkat.bersihkanSeleksi();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} perangkat desa berhasil dihapus secara permanen.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  const jalankanHapusMassalLembaga = async () => {
    if (seleksiLembaga.jumlahTerpilih === 0) return;
    setMenghapus(true);
    try {
      const daftarLogo = seleksiLembaga.itemTerpilih.map((l) => l.logo_url);
      const daftarId = [...seleksiLembaga.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('lembaga_desa')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      await hapusBanyakFotoMediaDesa(daftarLogo);
      hapusSemuaCachePublik();
      setHapusMassalLembagaTerbuka(false);
      seleksiLembaga.bersihkanSeleksi();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} lembaga masyarakat berhasil dihapus secara permanen.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  // --- Operasi Lembaga Masyarakat ---
  const bukaTambahLembaga = () => {
    setNotifikasi(null);
    setFormLembaga({
      ...FORM_LEMBAGA_AWAL,
      urutan: daftarLembaga.length + 1,
    });
    setModeFormLembaga(true);
  };

  const bukaEditLembaga = (item: LembagaDesaItem) => {
    setNotifikasi(null);
    setFormLembaga({
      ...item,
      logo_url: item.logo_url ?? null,
      tugas_pokok: item.tugas_pokok.length > 0 ? item.tugas_pokok : [''],
      pengurus:
        item.pengurus.length > 0
          ? item.pengurus
          : [{ jabatan: 'Ketua', nama: '' }],
    });
    setModeFormLembaga(true);
  };

  const ubahPengurus = (
    indeks: number,
    kolom: keyof PengurusLembagaItem,
    nilai: string,
  ) => {
    const salinan = [...formLembaga.pengurus];
    salinan[indeks] = { ...salinan[indeks], [kolom]: nilai };
    setFormLembaga({ ...formLembaga, pengurus: salinan });
  };

  const tambahPengurus = () => {
    setFormLembaga({
      ...formLembaga,
      pengurus: [...formLembaga.pengurus, { jabatan: '', nama: '' }],
    });
  };

  const hapusPengurus = (indeks: number) => {
    if (formLembaga.pengurus.length <= 1) {
      setFormLembaga({
        ...formLembaga,
        pengurus: [{ jabatan: '', nama: '' }],
      });
      return;
    }
    setFormLembaga({
      ...formLembaga,
      pengurus: formLembaga.pengurus.filter((_, idx) => idx !== indeks),
    });
  };

  const simpanLembaga = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const muatanDasar = {
        singkatan: formLembaga.singkatan.trim(),
        nama_lembaga: formLembaga.nama_lembaga.trim(),
        kategori: formLembaga.kategori.trim(),
        deskripsi: formLembaga.deskripsi.trim(),
        tugas_pokok: formLembaga.tugas_pokok.map((t) => t.trim()).filter(Boolean),
        pengurus: formLembaga.pengurus
          .filter((p) => p.jabatan.trim() || p.nama.trim())
          .map((p) => ({
            jabatan: p.jabatan.trim() || 'Pengurus',
            nama: p.nama.trim() || '-',
          })),
        jadwal_pelayanan: formLembaga.jadwal_pelayanan.trim(),
        urutan: Number(formLembaga.urutan) || 1,
      };

      const muatan =
        formLembaga.logo_url !== undefined
          ? { ...muatanDasar, logo_url: formLembaga.logo_url }
          : muatanDasar;

      if (formLembaga.id) {
        const { error } = await client
          .from('lembaga_desa')
          .update(muatan)
          .eq('id', formLembaga.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('lembaga_desa').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatSemua();
      setModeFormLembaga(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: formLembaga.id
          ? 'Data lembaga masyarakat berhasil diperbarui.'
          : 'Lembaga masyarakat baru berhasil ditambahkan.',
      });
    } catch (err) {
      const pesanAsli = terjemahkanGalatAdmin(err);
      const pesanBantuan = pesanAsli.includes('logo_url')
        ? 'Kolom logo_url belum ditambahkan ke tabel lembaga_desa di Supabase. Jalankan berkas migrasi SQL 20261222000004 terlebih dahulu.'
        : pesanAsli;
      setNotifikasi({ jenis: 'gagal', teks: pesanBantuan });
    } finally {
      setMenyimpan(false);
    }
  };

  const konfirmasiHapusLembaga = async () => {
    if (!hapusLembagaTarget) return;
    setMenghapus(true);
    try {
      const client = await getSupabaseClient();
      const { error } = await client
        .from('lembaga_desa')
        .delete()
        .eq('id', hapusLembagaTarget.id);
      if (error) throw error;

      await hapusFotoLamaMediaDesa(hapusLembagaTarget.logo_url);
      hapusSemuaCachePublik();
      setHapusLembagaTarget(null);
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Data lembaga masyarakat berhasil dihapus.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  // --- Form Penuh Lembaga Masyarakat ---
  if (subTab === 'lembaga' && modeFormLembaga) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker-editorial">Formulir Kelembagaan Desa</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {formLembaga.id
                ? 'Edit Lembaga Masyarakat'
                : 'Tambah Lembaga Masyarakat'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeFormLembaga(false)}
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
          onSubmit={(e) => void simpanLembaga(e)}
          className="card-surface space-y-5 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label
                htmlFor="singkatan-lembaga"
                className="block text-sm font-bold text-content"
              >
                Singkatan *
              </label>
              <input
                id="singkatan-lembaga"
                type="text"
                required
                value={formLembaga.singkatan}
                onChange={(e) =>
                  setFormLembaga({ ...formLembaga, singkatan: e.target.value })
                }
                placeholder="Contoh: BPD / TP-PKK"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="nama-lembaga"
                className="block text-sm font-bold text-content"
              >
                Nama Lengkap Lembaga *
              </label>
              <input
                id="nama-lembaga"
                type="text"
                required
                value={formLembaga.nama_lembaga}
                onChange={(e) =>
                  setFormLembaga({
                    ...formLembaga,
                    nama_lembaga: e.target.value,
                  })
                }
                placeholder="Contoh: Badan Permusyawaratan Desa"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="urutan-lembaga"
                className="block text-sm font-bold text-content"
              >
                Urutan Tampil
              </label>
              <input
                id="urutan-lembaga"
                type="number"
                min={1}
                value={formLembaga.urutan}
                onChange={(e) =>
                  setFormLembaga({
                    ...formLembaga,
                    urutan: Number(e.target.value) || 1,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <div className="space-y-5">
              <UnggahFotoAdmin
                label="Logo Lembaga Masyarakat (Opsional)"
                keterangan="Gunakan gambar logo lembaga berlatar bersih (PNG atau JPG). Bila dikosongkan, website menampilkan emblem singkatan lembaga."
                folder="identitas"
                fotoUrl={formLembaga.logo_url ?? null}
                onChange={(url) =>
                  setFormLembaga({ ...formLembaga, logo_url: url })
                }
                lebarMaks={480}
                rasioKotak="persegi"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="kategori-lembaga"
                    className="block text-sm font-bold text-content"
                  >
                    Jenis / Kategori Lembaga *
                  </label>
                  <input
                    id="kategori-lembaga"
                    type="text"
                    required
                    value={formLembaga.kategori}
                    onChange={(e) =>
                      setFormLembaga({
                        ...formLembaga,
                        kategori: e.target.value,
                      })
                    }
                    placeholder="Contoh: Mitra Pemerintahan Desa"
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jadwal-lembaga"
                    className="block text-sm font-bold text-content"
                  >
                    Jadwal Kegiatan / Pelayanan *
                  </label>
                  <input
                    id="jadwal-lembaga"
                    type="text"
                    required
                    value={formLembaga.jadwal_pelayanan}
                    onChange={(e) =>
                      setFormLembaga({
                        ...formLembaga,
                        jadwal_pelayanan: e.target.value,
                      })
                    }
                    placeholder="Contoh: Sekretariat Balai Desa pada jam kerja"
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="deskripsi-lembaga"
                  className="block text-sm font-bold text-content"
                >
                  Deskripsi Peran Lembaga *
                </label>
                <textarea
                  id="deskripsi-lembaga"
                  required
                  rows={4}
                  value={formLembaga.deskripsi}
                  onChange={(e) =>
                    setFormLembaga({
                      ...formLembaga,
                      deskripsi: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <InputDaftarTeks
                label="Tugas Pokok & Kegiatan Utama"
                nilai={formLembaga.tugas_pokok}
                onChange={(tugas_pokok) =>
                  setFormLembaga({ ...formLembaga, tugas_pokok })
                }
                placeholder="Contoh: Menampung dan menyalurkan aspirasi masyarakat desa"
                labelTambah="Tambah tugas pokok"
              />

              {/* Editor Susunan Pengurus */}
              <div className="flex flex-1 flex-col gap-2.5">
                <div>
                  <p className="text-sm font-bold text-content">
                    Susunan Pengurus Inti
                  </p>
                  <p className="text-xs text-content-muted">
                    Isi jabatan dan nama pengurus satu per satu.
                  </p>
                </div>

                <div className="space-y-2">
                  {formLembaga.pengurus.map((baris, indeks) => (
                    <div
                      key={indeks}
                      className="grid grid-cols-1 gap-2 rounded border border-border-subtle bg-surface-subtle p-3 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={baris.jabatan}
                          onChange={(e) =>
                            ubahPengurus(indeks, 'jabatan', e.target.value)
                          }
                          placeholder="Jabatan (misal: Ketua)"
                          aria-label={`Jabatan pengurus ${indeks + 1}`}
                          className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          value={baris.nama}
                          onChange={(e) =>
                            ubahPengurus(indeks, 'nama', e.target.value)
                          }
                          placeholder="Nama pengurus"
                          aria-label={`Nama pengurus ${indeks + 1}`}
                          className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() => hapusPengurus(indeks)}
                          aria-label={`Hapus pengurus ${indeks + 1}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded border border-border-subtle bg-surface text-content-muted hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-text"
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

                <div className="mt-auto pt-1">
                  <button
                    type="button"
                    onClick={tambahPengurus}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
                  >
                    <FontAwesomeIcon
                      icon={faPlus}
                      className="h-3 w-3 text-primary-text"
                      aria-hidden="true"
                    />
                    <span>Tambah Pengurus</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModeFormLembaga(false)}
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
              <span>
                {menyimpan ? 'Menyimpan...' : 'Simpan Lembaga Masyarakat'}
              </span>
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
          <p className="kicker-editorial">Pemerintahan &amp; Kelembagaan</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Perangkat Desa &amp; Lembaga Masyarakat
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola bagan struktur perangkat desa, foto struktur versi cetak,
            serta daftar lembaga beserta logonya.
          </p>
        </div>

        <button
          type="button"
          onClick={
            subTab === 'perangkat' ? bukaTambahAkar : bukaTambahLembaga
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:self-auto"
        >
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {subTab === 'perangkat'
              ? 'Tambah Akar Perangkat'
              : 'Tambah Lembaga Masyarakat'}
          </span>
        </button>
      </div>

      {/* Pemilih Sub-Tab */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => {
            setSubTab('perangkat');
            setKataCari('');
            seleksiLembaga.bersihkanSeleksi();
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'perangkat'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Perangkat Desa ({daftarPerangkat.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('lembaga');
            setKataCari('');
            seleksiPerangkat.bersihkanSeleksi();
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'lembaga'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Lembaga Masyarakat ({daftarLembaga.length})
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat data pemerintahan &amp; kelembagaan desa...
        </div>
      ) : subTab === 'perangkat' ? (
        <div className="space-y-5">
          {/* Pengunggah Foto Struktur Versi Cetak */}
          <section className="card-surface rounded-md p-5">
            <UnggahFotoAdmin
              label="Foto Struktur Organisasi Perangkat Desa Versi Cetak"
              keterangan={
                menyimpanStrukturCetak
                  ? 'Menyimpan tautan foto struktur cetak...'
                  : 'Unggah gambar desain/baliho struktur organisasi resmi desa (otomatis disimpan dengan resolusi tajam hingga lebar 1920px untuk tab Foto Struktur Cetak).'
              }
              folder="identitas"
              fotoUrl={fotoStrukturCetakUrl}
              onChange={(urlBaru) => void simpanFotoStrukturCetak(urlBaru)}
              lebarMaks={1920}
            />
          </section>

          {/* Sakelar Mode Tampilan: Bagan Pohon Interaktif vs Daftar Kartu */}
          <div
            role="tablist"
            aria-label="Pilih mode tampilan perangkat desa"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tampilanPerangkat === 'pohon'}
              onClick={() => {
                setTampilanPerangkat('pohon');
                seleksiPerangkat.bersihkanSeleksi();
              }}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                tampilanPerangkat === 'pohon'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
              }`}
            >
              <FontAwesomeIcon
                icon={faSitemap}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />
              <span>Bagan Pohon (Edit Langsung)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tampilanPerangkat === 'daftar'}
              onClick={() => setTampilanPerangkat('daftar')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                tampilanPerangkat === 'daftar'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
              }`}
            >
              <FontAwesomeIcon
                icon={faList}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />
              <span>Daftar Kartu &amp; Pilih Massal</span>
            </button>
          </div>

          {tampilanPerangkat === 'pohon' ? (
            <BaganPerangkatDesa
              daftarPerangkat={daftarPerangkat}
              modeAdmin
              onKlikNodeAdmin={bukaEditPerangkat}
              onTambahCabang={bukaTambahCabang}
              onTambahAkar={bukaTambahAkar}
              onHapusNode={(pejabat) => setHapusPerangkatTarget(pejabat)}
            />
          ) : (
            <div className="space-y-4">
              {daftarPerangkat.length > 0 && (
                <>
                  <CariAdminBar
                    nilai={kataCari}
                    onChange={setKataCari}
                    placeholder="Cari nama pejabat, jabatan, atau kelompok..."
                    labelAria="Cari perangkat desa"
                    jumlahHasil={perangkatTersaring.length}
                    jumlahTotal={daftarPerangkat.length}
                    satuan="perangkat desa"
                  />

                  <BilahSeleksiMassal
                    jumlahTerpilih={seleksiPerangkat.jumlahTerpilih}
                    jumlahTampil={perangkatTersaring.length}
                    jumlahTersaring={perangkatTersaring.length}
                    satuan="perangkat desa"
                    semuaTampilTerpilih={seleksiPerangkat.semuaTampilTerpilih}
                    sebagianTampilTerpilih={
                      seleksiPerangkat.sebagianTampilTerpilih
                    }
                    semuaTersaringTerpilih={
                      seleksiPerangkat.semuaTersaringTerpilih
                    }
                    sedangMemproses={menghapus}
                    onToggleSemuaTampil={seleksiPerangkat.toggleSemuaTampil}
                    onPilihSemuaTersaring={seleksiPerangkat.pilihSemuaTersaring}
                    onBersihkanSeleksi={seleksiPerangkat.bersihkanSeleksi}
                    onHapusTerpilih={() =>
                      setHapusMassalPerangkatTerbuka(true)
                    }
                  />
                </>
              )}

              {perangkatTersaring.length === 0 && daftarPerangkat.length > 0 ? (
                <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
                  <p>
                    Tidak ada perangkat desa yang cocok dengan pencarian Anda.
                  </p>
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
                  {perangkatTersaring.map((item) => {
                    const terpilih = seleksiPerangkat.apakahTerpilih(item.id);
                    const induk =
                      item.parent_id !== null && item.parent_id !== undefined
                        ? petaPerangkatById.get(item.parent_id)
                        : undefined;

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
                            onChange={() => seleksiPerangkat.toggleItem(item.id)}
                            labelAria={`Pilih perangkat desa ${item.jabatan} (${item.nama})`}
                            className="mt-0.5"
                          />
                          {item.foto_url ? (
                            <img
                              src={item.foto_url}
                              alt=""
                              className="h-14 w-14 shrink-0 rounded border border-border-subtle object-cover"
                            />
                          ) : (
                            <div className="font-editorial flex h-14 w-14 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-sm font-bold text-primary-text">
                              {ambilInisialPerangkat(item.nama, item.jabatan)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-primary-text uppercase">
                              {ambilLabelKategoriJabatan(item.kategori_jabatan)}
                            </p>
                            <h3 className="mt-0.5 font-sans text-base font-bold text-content">
                              {item.jabatan}
                            </h3>
                            <p className="text-sm font-medium text-content">
                              {item.nama}
                            </p>
                            <p className="mt-0.5 text-xs text-content-muted">
                              {induk ? `Di bawah: ${induk.jabatan}` : 'Akar Utama'}{' '}
                              &bull; Urutan #{item.urutan} &bull;{' '}
                              {item.tupoksi.length} butir tupoksi
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 border-t border-border-subtle pt-3">
                          <button
                            type="button"
                            onClick={() => bukaTambahCabang(item)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-subtle bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-primary-text hover:bg-surface-muted"
                          >
                            <FontAwesomeIcon
                              icon={faPlus}
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Cabang</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => bukaEditPerangkat(item)}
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
                            onClick={() => setHapusPerangkatTarget(item)}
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
        </div>
      ) : (
        <div className="space-y-4">
          {daftarLembaga.length > 0 && (
            <>
              <CariAdminBar
                nilai={kataCari}
                onChange={setKataCari}
                placeholder="Cari singkatan, nama lembaga, atau kategori..."
                labelAria="Cari lembaga masyarakat"
                jumlahHasil={lembagaTersaring.length}
                jumlahTotal={daftarLembaga.length}
                satuan="lembaga masyarakat"
              />

              <BilahSeleksiMassal
                jumlahTerpilih={seleksiLembaga.jumlahTerpilih}
                jumlahTampil={lembagaTersaring.length}
                jumlahTersaring={lembagaTersaring.length}
                satuan="lembaga masyarakat"
                semuaTampilTerpilih={seleksiLembaga.semuaTampilTerpilih}
                sebagianTampilTerpilih={seleksiLembaga.sebagianTampilTerpilih}
                semuaTersaringTerpilih={seleksiLembaga.semuaTersaringTerpilih}
                sedangMemproses={menghapus}
                onToggleSemuaTampil={seleksiLembaga.toggleSemuaTampil}
                onPilihSemuaTersaring={seleksiLembaga.pilihSemuaTersaring}
                onBersihkanSeleksi={seleksiLembaga.bersihkanSeleksi}
                onHapusTerpilih={() => setHapusMassalLembagaTerbuka(true)}
              />
            </>
          )}

          {lembagaTersaring.length === 0 && daftarLembaga.length > 0 ? (
            <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
              <p>Tidak ada lembaga masyarakat yang cocok dengan pencarian Anda.</p>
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
              {lembagaTersaring.map((item) => {
                const terpilih = seleksiLembaga.apakahTerpilih(item.id);
                return (
                <article
                  key={item.id}
                  className={`card-surface flex flex-col justify-between gap-4 rounded-md p-4 transition-colors sm:flex-row sm:items-center sm:p-5 ${
                    terpilih ? 'border-primary ring-2 ring-primary/30' : ''
                  }`}
                >
              <div className="flex min-w-0 items-center gap-3.5">
                <CheckboxItemAdmin
                  checked={terpilih}
                  onChange={() => seleksiLembaga.toggleItem(item.id)}
                  labelAria={`Pilih lembaga ${item.nama_lembaga}`}
                />
                {item.logo_url ? (
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded border border-border-subtle bg-surface p-1">
                    <img
                      src={item.logo_url}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="font-editorial flex h-13 w-13 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle px-1 text-center text-xs font-bold text-primary-text">
                    {item.singkatan.slice(0, 6)}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded border border-primary bg-primary px-2 py-0.5 font-bold text-primary-foreground">
                      {item.singkatan}
                    </span>
                    <span className="font-semibold text-primary-text">
                      {item.kategori}
                    </span>
                  </div>
                  <h3 className="mt-1 font-sans text-base font-bold text-content">
                    {item.nama_lembaga}
                  </h3>
                  <p className="mt-0.5 text-xs text-content-muted">
                    {item.pengurus.length} pengurus inti &bull;{' '}
                    {item.jadwal_pelayanan}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-border-subtle pt-3 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => bukaEditLembaga(item)}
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
                  onClick={() => setHapusLembagaTarget(item)}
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
            </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Edit / Tambah Node Perangkat Desa */}
      <ModalDetail
        terbuka={modalPerangkatTerbuka}
        onTutup={menyimpan ? () => {} : () => setModalPerangkatTerbuka(false)}
        kicker="Struktur Pohon Perangkat Desa"
        judul={
          formPerangkat.id
            ? `Edit Node: ${formPerangkat.jabatan || 'Perangkat Desa'}`
            : formPerangkat.parent_id !== null
              ? `Tambah Cabang di Bawah ${
                  petaPerangkatById.get(formPerangkat.parent_id)?.jabatan ??
                  'Induk'
                }`
              : 'Tambah Akar Bagan Baru'
        }
        subjudul="Atur jabatan, pejabat, atasan langsung pada bagan, pasfoto, dan rincian tupoksi."
        lebar="lebar"
      >
        <form onSubmit={(e) => void simpanPerangkat(e)} className="space-y-5">
          <NotifikasiAdmin
            pesan={notifikasi}
            onTutup={() => setNotifikasi(null)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="induk-perangkat"
                className="block text-sm font-bold text-content"
              >
                Induk / Atasan pada Bagan Pohon
              </label>
              <select
                id="induk-perangkat"
                value={formPerangkat.parent_id ?? ''}
                onChange={(e) =>
                  setFormPerangkat({
                    ...formPerangkat,
                    parent_id: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              >
                <option value="">
                  Akar Utama (Puncak Bagan / Tanpa Atasan)
                </option>
                {opsiIndukValid.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-content-muted">
                Opsi diri sendiri dan bawahannya disembunyikan otomatis agar
                struktur pohon tidak melingkar.
              </p>
            </div>

            <div>
              <label
                htmlFor="nama-perangkat"
                className="block text-sm font-bold text-content"
              >
                Nama Lengkap Pejabat *
              </label>
              <input
                id="nama-perangkat"
                type="text"
                required
                value={formPerangkat.nama}
                onChange={(e) =>
                  setFormPerangkat({ ...formPerangkat, nama: e.target.value })
                }
                placeholder="Contoh: H. Ahmad Suryana"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="jabatan-perangkat"
                className="block text-sm font-bold text-content"
              >
                Nama Jabatan *
              </label>
              <input
                id="jabatan-perangkat"
                type="text"
                required
                value={formPerangkat.jabatan}
                onChange={(e) =>
                  setFormPerangkat({
                    ...formPerangkat,
                    jabatan: e.target.value,
                  })
                }
                placeholder="Contoh: Sekretaris Desa / Kepala Dusun I"
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="kelompok-perangkat"
                className="block text-sm font-bold text-content"
              >
                Label Kelompok Jabatan
              </label>
              <select
                id="kelompok-perangkat"
                value={formPerangkat.kategori_jabatan}
                onChange={(e) =>
                  setFormPerangkat({
                    ...formPerangkat,
                    kategori_jabatan:
                      e.target.value as KategoriJabatanPerangkat,
                  })
                }
                className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
              >
                {OPSI_KATEGORI_JABATAN.map((op) => (
                  <option key={op.nilai} value={op.nilai}>
                    {op.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="masa-perangkat"
                  className="block text-sm font-bold text-content"
                >
                  Masa Jabatan
                </label>
                <input
                  id="masa-perangkat"
                  type="text"
                  value={formPerangkat.masa_jabatan}
                  onChange={(e) =>
                    setFormPerangkat({
                      ...formPerangkat,
                      masa_jabatan: e.target.value,
                    })
                  }
                  placeholder="Contoh: 2024 - 2032"
                  className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="urutan-perangkat"
                  className="block text-sm font-bold text-content"
                >
                  Urutan Cabang
                </label>
                <input
                  id="urutan-perangkat"
                  type="number"
                  min={1}
                  value={formPerangkat.urutan}
                  onChange={(e) =>
                    setFormPerangkat({
                      ...formPerangkat,
                      urutan: Number(e.target.value) || 1,
                    })
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            <UnggahFotoAdmin
              label="Pasfoto Resmi Perangkat Desa (Opsional)"
              folder="perangkat"
              fotoUrl={formPerangkat.foto_url}
              onChange={(url) =>
                setFormPerangkat({ ...formPerangkat, foto_url: url })
              }
            />

            <InputDaftarTeks
              label="Tugas Pokok dan Fungsi (Tupoksi)"
              keterangan="Ditampilkan saat warga menekan kartu pejabat pada bagan struktur desa."
              nilai={formPerangkat.tupoksi}
              onChange={(tupoksi) =>
                setFormPerangkat({ ...formPerangkat, tupoksi })
              }
              placeholder="Contoh: Melaksanakan urusan ketatausahaan dan administrasi surat desa"
              labelTambah="Tambah butir tupoksi"
              className="flex-1 h-full"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {formPerangkat.id !== null && (
                <button
                  type="button"
                  disabled={menyimpan}
                  onClick={() => {
                    const target = petaPerangkatById.get(formPerangkat.id!);
                    setModalPerangkatTerbuka(false);
                    if (target) {
                      setHapusPerangkatTarget(target);
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded border border-status-error-border bg-status-error-bg px-4 py-2 text-sm font-semibold text-status-error-text hover:opacity-90 disabled:opacity-50"
                >
                  <FontAwesomeIcon
                    icon={faTrash}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  <span>Hapus Node</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalPerangkatTerbuka(false)}
                disabled={menyimpan}
                className="inline-flex min-h-[44px] items-center rounded border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-content hover:bg-surface-subtle disabled:opacity-50"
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
                <span>
                  {menyimpan ? 'Menyimpan...' : 'Simpan Perangkat Desa'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </ModalDetail>

      <DialogKonfirmasiHapus
        terbuka={hapusPerangkatTarget !== null}
        judulItem={
          hapusPerangkatTarget
            ? (() => {
                const jumlahAnak = daftarPerangkat.filter(
                  (p) => p.parent_id === hapusPerangkatTarget.id,
                ).length;
                const dasar = `${hapusPerangkatTarget.jabatan} (${hapusPerangkatTarget.nama})`;
                return jumlahAnak > 0
                  ? `${dasar} — ${jumlahAnak} cabang bawahannya akan otomatis naik ke tingkat induk di atasnya`
                  : dasar;
              })()
            : ''
        }
        sedangMenghapus={menghapus}
        onBatal={() => setHapusPerangkatTarget(null)}
        onKonfirmasi={() => void konfirmasiHapusPerangkat()}
      />

      <DialogKonfirmasiHapus
        terbuka={hapusLembagaTarget !== null}
        judulItem={hapusLembagaTarget?.nama_lembaga ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setHapusLembagaTarget(null)}
        onKonfirmasi={() => void konfirmasiHapusLembaga()}
      />

      <DialogKonfirmasiHapus
        terbuka={hapusMassalPerangkatTerbuka}
        judulItem={`${seleksiPerangkat.jumlahTerpilih} perangkat desa terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setHapusMassalPerangkatTerbuka(false)}
        onKonfirmasi={() => void jalankanHapusMassalPerangkat()}
      />

      <DialogKonfirmasiHapus
        terbuka={hapusMassalLembagaTerbuka}
        judulItem={`${seleksiLembaga.jumlahTerpilih} lembaga masyarakat terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setHapusMassalLembagaTerbuka(false)}
        onKonfirmasi={() => void jalankanHapusMassalLembaga()}
      />
    </div>
  );
}
