import { useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCalendarCheck,
  faFloppyDisk,
  faPenToSquare,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type { InfoDesa, LayananSuratItem } from '../../lib/types';
import { getSupabaseClient, hapusSemuaCachePublik } from '../../lib/supabase';
import { terjemahkanGalatAdmin } from '../../lib/admin';
import { useSeleksiMassal } from '../../lib/seleksiMassal';
import BilahSeleksiMassal, { CheckboxItemAdmin } from './BilahSeleksiMassal';
import CariAdminBar from './CariAdminBar';
import InputDaftarTeks from './InputDaftarTeks';
import {
  DialogKonfirmasiHapus,
  NotifikasiAdmin,
  type PesanNotifikasiAdmin,
} from './NotifikasiAdmin';
import UnggahFotoAdmin from './UnggahFotoAdmin';

export const KUNCI_STORAGE_PITA_CONTOH = 'desa-tanjungsari-pita-contoh';

function formatTanggalHariIniIndonesia(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const FORM_INFO_AWAL: InfoDesa = {
  nama_desa: 'Desa Tanjungsari',
  kecamatan: 'Kecamatan Sukaresik',
  kabupaten: 'Kabupaten Tasikmalaya',
  deskripsi_hero: '',
  foto_hero_url: null,
  alamat_kantor: '',
  jam_pelayanan: '',
  nomor_whatsapp: '',
  peta_embed_url: null,
  terakhir_diperbarui: '',
  tampilkan_pita_contoh: true,
};

const FORM_SURAT_AWAL: Omit<LayananSuratItem, 'id'> & {
  id: number | null;
} = {
  id: null,
  nama_surat: '',
  deskripsi: '',
  persyaratan: [''],
  catatan: '',
  urutan: 1,
};

export default function PanelSuratKontakAdmin() {
  const [subTab, setSubTab] = useState<'info_desa' | 'layanan_surat'>(
    'info_desa',
  );
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  const [formInfo, setFormInfo] = useState<InfoDesa>(FORM_INFO_AWAL);
  const [daftarSurat, setDaftarSurat] = useState<LayananSuratItem[]>([]);
  const [kataCariSurat, setKataCariSurat] = useState('');
  const [modeFormSurat, setModeFormSurat] = useState(false);
  const [formSurat, setFormSurat] = useState(FORM_SURAT_AWAL);
  const [targetHapusSurat, setTargetHapusSurat] =
    useState<LayananSuratItem | null>(null);
  const [konfirmasiHapusMassalSurat, setKonfirmasiHapusMassalSurat] =
    useState(false);
  const [menghapus, setMenghapus] = useState(false);

  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatSemua = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const [resInfo, resSurat] = await Promise.all([
        client.from('info_desa').select('*').eq('id', 1).maybeSingle(),
        client
          .from('layanan_surat')
          .select('*')
          .order('urutan', { ascending: true }),
      ]);

      if (resInfo.error) throw resInfo.error;
      if (resSurat.error) throw resSurat.error;

      if (resInfo.data) {
        const d = resInfo.data;
        setFormInfo({
          nama_desa: String(d.nama_desa ?? 'Desa Tanjungsari'),
          kecamatan: String(d.kecamatan ?? 'Kecamatan Sukaresik'),
          kabupaten: String(d.kabupaten ?? 'Kabupaten Tasikmalaya'),
          deskripsi_hero: String(d.deskripsi_hero ?? ''),
          foto_hero_url: d.foto_hero_url ? String(d.foto_hero_url) : null,
          alamat_kantor: String(d.alamat_kantor ?? ''),
          jam_pelayanan: String(d.jam_pelayanan ?? ''),
          nomor_whatsapp: String(d.nomor_whatsapp ?? ''),
          peta_embed_url: d.peta_embed_url ? String(d.peta_embed_url) : null,
          terakhir_diperbarui: String(d.terakhir_diperbarui ?? ''),
          tampilkan_pita_contoh:
            d.tampilkan_pita_contoh !== undefined
              ? Boolean(d.tampilkan_pita_contoh)
              : true,
        });
      }

      setDaftarSurat(
        (resSurat.data ?? []).map((s) => ({
          id: Number(s.id),
          nama_surat: String(s.nama_surat ?? ''),
          deskripsi: String(s.deskripsi ?? ''),
          persyaratan: Array.isArray(s.persyaratan)
            ? (s.persyaratan as string[])
            : [],
          catatan: s.catatan ? String(s.catatan) : '',
          urutan: Number(s.urutan ?? 1),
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

  const suratTersaring = useMemo(() => {
    const kueri = kataCariSurat.trim().toLowerCase();
    if (!kueri) return daftarSurat;
    return daftarSurat.filter(
      (item) =>
        item.nama_surat.toLowerCase().includes(kueri) ||
        item.deskripsi.toLowerCase().includes(kueri) ||
        item.persyaratan.join(' ').toLowerCase().includes(kueri) ||
        (item.catatan ?? '').toLowerCase().includes(kueri),
    );
  }, [daftarSurat, kataCariSurat]);

  const seleksiSurat = useSeleksiMassal(
    daftarSurat,
    suratTersaring,
    suratTersaring,
  );

  // --- Operasi Info Desa ---
  const simpanInfoDesa = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const statusPita = Boolean(formInfo.tampilkan_pita_contoh);

      const { error } = await client.from('info_desa').upsert({
        id: 1,
        nama_desa: formInfo.nama_desa.trim(),
        kecamatan: formInfo.kecamatan.trim(),
        kabupaten: formInfo.kabupaten.trim(),
        deskripsi_hero: formInfo.deskripsi_hero.trim(),
        foto_hero_url: formInfo.foto_hero_url || null,
        alamat_kantor: formInfo.alamat_kantor.trim(),
        jam_pelayanan: formInfo.jam_pelayanan.trim(),
        nomor_whatsapp: formInfo.nomor_whatsapp.trim(),
        peta_embed_url:
          formInfo.peta_embed_url && formInfo.peta_embed_url.trim()
            ? formInfo.peta_embed_url.trim()
            : null,
        terakhir_diperbarui:
          formInfo.terakhir_diperbarui.trim() ||
          formatTanggalHariIniIndonesia(),
        tampilkan_pita_contoh: statusPita,
      });

      if (error) throw error;

      try {
        localStorage.setItem(
          KUNCI_STORAGE_PITA_CONTOH,
          statusPita ? 'true' : 'false',
        );
      } catch {
        // Abaikan bila mode privat membatasi penyimpanan lokal
      }

      hapusSemuaCachePublik();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Pengaturan identitas kantor desa, kontak, dan pita contoh berhasil disimpan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  // --- Operasi Layanan Surat ---
  const bukaTambahSurat = () => {
    setNotifikasi(null);
    setFormSurat({
      ...FORM_SURAT_AWAL,
      urutan: daftarSurat.length + 1,
    });
    setModeFormSurat(true);
  };

  const bukaEditSurat = (item: LayananSuratItem) => {
    setNotifikasi(null);
    setFormSurat({
      ...item,
      catatan: item.catatan ?? '',
      persyaratan: item.persyaratan.length > 0 ? item.persyaratan : [''],
    });
    setModeFormSurat(true);
  };

  const simpanSurat = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const muatan = {
        nama_surat: formSurat.nama_surat.trim(),
        deskripsi: formSurat.deskripsi.trim(),
        persyaratan: formSurat.persyaratan
          .map((p) => p.trim())
          .filter(Boolean),
        catatan:
          formSurat.catatan && formSurat.catatan.trim()
            ? formSurat.catatan.trim()
            : null,
        urutan: Number(formSurat.urutan) || 1,
      };

      if (formSurat.id) {
        const { error } = await client
          .from('layanan_surat')
          .update(muatan)
          .eq('id', formSurat.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('layanan_surat').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatSemua();
      setModeFormSurat(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: formSurat.id
          ? 'Persyaratan layanan surat berhasil diperbarui.'
          : 'Jenis layanan surat baru berhasil ditambahkan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  const jalankanHapusMassalSurat = async () => {
    if (seleksiSurat.jumlahTerpilih === 0) return;
    setMenghapus(true);
    try {
      const daftarId = [...seleksiSurat.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('layanan_surat')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      hapusSemuaCachePublik();
      setKonfirmasiHapusMassalSurat(false);
      seleksiSurat.bersihkanSeleksi();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} jenis layanan surat berhasil dihapus secara permanen.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  const konfirmasiHapusSurat = async () => {
    if (!targetHapusSurat) return;
    setMenghapus(true);
    try {
      const client = await getSupabaseClient();
      const { error } = await client
        .from('layanan_surat')
        .delete()
        .eq('id', targetHapusSurat.id);
      if (error) throw error;

      hapusSemuaCachePublik();
      setTargetHapusSurat(null);
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Jenis layanan surat berhasil dihapus.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  if (subTab === 'layanan_surat' && modeFormSurat) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker-editorial">Formulir Administrasi Warga</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {formSurat.id
                ? 'Edit Syarat Layanan Surat'
                : 'Tambah Jenis Layanan Surat'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeFormSurat(false)}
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
          onSubmit={(e) => void simpanSurat(e)}
          className="card-surface space-y-6 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
            {/* Kolom Kiri: Identitas & Penjelasan Surat */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-9">
                  <label
                    htmlFor="nama-surat"
                    className="block text-sm font-bold text-content"
                  >
                    Nama Layanan Surat *
                  </label>
                  <input
                    id="nama-surat"
                    type="text"
                    required
                    value={formSurat.nama_surat}
                    onChange={(e) =>
                      setFormSurat({ ...formSurat, nama_surat: e.target.value })
                    }
                    placeholder="Contoh: Surat Keterangan Usaha (SKU)"
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="urutan-surat"
                    className="block text-sm font-bold text-content"
                  >
                    Urutan
                  </label>
                  <input
                    id="urutan-surat"
                    type="number"
                    min={1}
                    value={formSurat.urutan}
                    onChange={(e) =>
                      setFormSurat({
                        ...formSurat,
                        urutan: Number(e.target.value) || 1,
                      })
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="deskripsi-surat"
                  className="block text-sm font-bold text-content"
                >
                  Penjelasan Kegunaan Surat *
                </label>
                <textarea
                  id="deskripsi-surat"
                  required
                  rows={3}
                  value={formSurat.deskripsi}
                  onChange={(e) =>
                    setFormSurat({ ...formSurat, deskripsi: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="catatan-surat"
                  className="block text-sm font-bold text-content"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  id="catatan-surat"
                  type="text"
                  value={formSurat.catatan ?? ''}
                  onChange={(e) =>
                    setFormSurat({ ...formSurat, catatan: e.target.value })
                  }
                  placeholder="Contoh: Gratis tanpa dipungut biaya pelayanan desa"
                  className="mt-1.5 min-h-[44px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                />
              </div>
            </div>

            {/* Kolom Kanan: Daftar Berkas Persyaratan */}
            <div className="flex flex-col">
              <InputDaftarTeks
                label="Berkas Persyaratan yang Harus Dibawa Warga"
                keterangan="Tambahkan syarat dokumen satu per satu agar jelas dibaca warga."
                nilai={formSurat.persyaratan}
                onChange={(persyaratan) =>
                  setFormSurat({ ...formSurat, persyaratan })
                }
                placeholder="Contoh: Fotokopi KTP dan Kartu Keluarga (KK)"
                labelTambah="Tambah syarat berkas"
                className="flex-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModeFormSurat(false)}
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
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Layanan Surat'}</span>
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
          <p className="kicker-editorial">Layanan Warga &amp; Kantor Desa</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Info Kontak Desa &amp; Syarat Layanan Surat
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola kontak kantor desa, foto utama Beranda, pita mode contoh,
            serta daftar syarat surat.
          </p>
        </div>

        {subTab === 'layanan_surat' && (
          <button
            type="button"
            onClick={bukaTambahSurat}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:self-auto"
          >
            <FontAwesomeIcon
              icon={faPlus}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Tambah Layanan Surat</span>
          </button>
        )}
      </div>

      {/* Sub-Tab */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => {
            setSubTab('info_desa');
            setKataCariSurat('');
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'info_desa'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Info Kontak, Hero, &amp; Pita Contoh
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('layanan_surat');
            setKataCariSurat('');
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'layanan_surat'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Syarat Layanan Surat ({daftarSurat.length})
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat pengaturan kantor desa &amp; layanan surat...
        </div>
      ) : subTab === 'info_desa' ? (
        <form onSubmit={(e) => void simpanInfoDesa(e)} className="space-y-6">
          {/* Sakelar Pita Mode Data Contoh */}
          <section className="card-surface rounded-md border-l-4 border-l-primary p-5 sm:p-6">
            <label className="flex cursor-pointer items-start gap-3.5">
              <input
                type="checkbox"
                checked={Boolean(formInfo.tampilkan_pita_contoh)}
                onChange={(e) =>
                  setFormInfo({
                    ...formInfo,
                    tampilkan_pita_contoh: e.target.checked,
                  })
                }
                className="mt-1 h-5 w-5 shrink-0 accent-primary"
              />
              <div>
                <p className="text-sm font-bold text-content">
                  Tampilkan pita pemberitahuan &ldquo;Mode Data Contoh&rdquo; di
                  bagian paling atas website publik
                </p>
                <p className="mt-1 text-xs leading-relaxed text-content-muted">
                  Hilangkan centang ini lalu klik Simpan apabila seluruh nama
                  pejabat, nomor WhatsApp resmi, dan angka statistik Desa
                  Tanjungsari sudah selesai diverifikasi.
                </p>
              </div>
            </label>
          </section>

          {/* Baris 2 Kolom: Identitas & Hero (Kiri) + Kontak Kantor Desa (Kanan) */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-stretch">
            {/* Identitas & Hero Beranda */}
            <section className="card-surface flex h-full flex-col gap-5 rounded-md p-5 sm:p-6">
              <h3 className="font-sans text-base font-bold text-content">
                Identitas Desa &amp; Sambutan Beranda
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="info-nama-desa"
                    className="block text-sm font-bold text-content"
                  >
                    Nama Desa *
                  </label>
                  <input
                    id="info-nama-desa"
                    type="text"
                    required
                    value={formInfo.nama_desa}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, nama_desa: e.target.value })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="info-kecamatan"
                    className="block text-sm font-bold text-content"
                  >
                    Kecamatan *
                  </label>
                  <input
                    id="info-kecamatan"
                    type="text"
                    required
                    value={formInfo.kecamatan}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, kecamatan: e.target.value })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="info-kabupaten"
                    className="block text-sm font-bold text-content"
                  >
                    Kabupaten *
                  </label>
                  <input
                    id="info-kabupaten"
                    type="text"
                    required
                    value={formInfo.kabupaten}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, kabupaten: e.target.value })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="info-hero"
                  className="block text-sm font-bold text-content"
                >
                  Deskripsi Sambutan Utama (Hero Beranda) *
                </label>
                <textarea
                  id="info-hero"
                  required
                  rows={4}
                  value={formInfo.deskripsi_hero}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, deskripsi_hero: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>

              <div className="mt-auto">
                <UnggahFotoAdmin
                  label="Foto Utama Hero Beranda"
                  folder="identitas"
                  fotoUrl={formInfo.foto_hero_url ?? null}
                  onChange={(url) =>
                    setFormInfo({ ...formInfo, foto_hero_url: url })
                  }
                />
              </div>
            </section>

            {/* Kontak Kantor Desa */}
            <section className="card-surface flex h-full flex-col gap-4 rounded-md p-5 sm:p-6">
              <h3 className="font-sans text-base font-bold text-content">
                Alamat, Jam Pelayanan, &amp; Kontak Resmi
              </h3>

              <div>
                <label
                  htmlFor="info-alamat"
                  className="block text-sm font-bold text-content"
                >
                  Alamat Lengkap Kantor Desa *
                </label>
                <textarea
                  id="info-alamat"
                  required
                  rows={3}
                  value={formInfo.alamat_kantor}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, alamat_kantor: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="info-jam"
                    className="block text-sm font-bold text-content"
                  >
                    Jam Pelayanan Kantor Desa *
                  </label>
                  <input
                    id="info-jam"
                    type="text"
                    required
                    value={formInfo.jam_pelayanan}
                    onChange={(e) =>
                      setFormInfo({
                        ...formInfo,
                        jam_pelayanan: e.target.value,
                      })
                    }
                    placeholder="Contoh: Senin - Jumat, 08.00 - 15.00 WIB"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="info-wa"
                    className="block text-sm font-bold text-content"
                  >
                    Nomor WhatsApp Pelayanan Kantor Desa *
                  </label>
                  <input
                    id="info-wa"
                    type="text"
                    required
                    value={formInfo.nomor_whatsapp}
                    onChange={(e) =>
                      setFormInfo({
                        ...formInfo,
                        nomor_whatsapp: e.target.value,
                      })
                    }
                    placeholder="Contoh: 081234567890"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="info-tanggal"
                    className="block text-sm font-bold text-content"
                  >
                    Label &ldquo;Terakhir Diperbarui&rdquo; di Footer
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="info-tanggal"
                      type="text"
                      value={formInfo.terakhir_diperbarui}
                      onChange={(e) =>
                        setFormInfo({
                          ...formInfo,
                          terakhir_diperbarui: e.target.value,
                        })
                      }
                      placeholder="Contoh: 28 Desember 2026"
                      className="min-h-[42px] min-w-0 flex-1 rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormInfo({
                          ...formInfo,
                          terakhir_diperbarui: formatTanggalHariIniIndonesia(),
                        })
                      }
                      className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded border border-border-strong bg-surface px-3 text-xs font-semibold text-content hover:bg-surface-subtle"
                    >
                      <FontAwesomeIcon
                        icon={faCalendarCheck}
                        className="h-3.5 w-3.5 text-primary-text"
                        aria-hidden="true"
                      />
                      <span>Hari Ini</span>
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="info-embed"
                    className="block text-sm font-bold text-content"
                  >
                    Tautan Google Maps Kantor Desa (Opsional)
                  </label>
                  <input
                    id="info-embed"
                    type="text"
                    value={formInfo.peta_embed_url ?? ''}
                    onChange={(e) => {
                      const nilai = e.target.value;
                      const cocokIframe = nilai.match(/src=["']([^"']+)["']/i);
                      setFormInfo({
                        ...formInfo,
                        peta_embed_url: (cocokIframe?.[1] ?? nilai) || null,
                      });
                    }}
                    placeholder="Tautan berbagi Google Maps atau URL /maps/embed"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                  <p className="mt-1 text-xs text-content-muted">
                    Dapat diisi tautan berbagi Google Maps biasa (untuk tombol
                    rute) atau URL khusus sematan <code>/maps/embed</code>.
                  </p>
                </div>
              </div>
            </section>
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
              <span>
                {menyimpan ? 'Menyimpan...' : 'Simpan Pengaturan Kantor Desa'}
              </span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {daftarSurat.length > 0 && (
            <>
              <CariAdminBar
                nilai={kataCariSurat}
                onChange={setKataCariSurat}
                placeholder="Cari nama surat atau syarat berkas..."
                labelAria="Cari layanan surat"
                jumlahHasil={suratTersaring.length}
                jumlahTotal={daftarSurat.length}
                satuan="layanan surat"
              />

              <BilahSeleksiMassal
                jumlahTerpilih={seleksiSurat.jumlahTerpilih}
                jumlahTampil={suratTersaring.length}
                jumlahTersaring={suratTersaring.length}
                satuan="layanan surat"
                semuaTampilTerpilih={seleksiSurat.semuaTampilTerpilih}
                sebagianTampilTerpilih={seleksiSurat.sebagianTampilTerpilih}
                semuaTersaringTerpilih={seleksiSurat.semuaTersaringTerpilih}
                sedangMemproses={menghapus}
                onToggleSemuaTampil={seleksiSurat.toggleSemuaTampil}
                onPilihSemuaTersaring={seleksiSurat.pilihSemuaTersaring}
                onBersihkanSeleksi={seleksiSurat.bersihkanSeleksi}
                onHapusTerpilih={() => setKonfirmasiHapusMassalSurat(true)}
              />
            </>
          )}

          {suratTersaring.length === 0 && daftarSurat.length > 0 ? (
            <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
              <p>Tidak ada layanan surat yang cocok dengan pencarian Anda.</p>
              <button
                type="button"
                onClick={() => setKataCariSurat('')}
                className="inline-flex min-h-[38px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {suratTersaring.map((item) => {
                const terpilih = seleksiSurat.apakahTerpilih(item.id);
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
                  onChange={() => seleksiSurat.toggleItem(item.id)}
                  labelAria={`Pilih layanan surat ${item.nama_surat}`}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                <p className="text-xs font-bold text-primary-text uppercase">
                  Urutan #{item.urutan} &bull; {item.persyaratan.length} syarat
                  berkas
                </p>
                <h3 className="mt-1 font-sans text-base font-bold text-content">
                  {item.nama_surat}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-content-muted sm:text-sm">
                  {item.deskripsi}
                </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-border-subtle pt-3 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  onClick={() => bukaEditSurat(item)}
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
                  onClick={() => setTargetHapusSurat(item)}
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

      <DialogKonfirmasiHapus
        terbuka={targetHapusSurat !== null}
        judulItem={targetHapusSurat?.nama_surat ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setTargetHapusSurat(null)}
        onKonfirmasi={() => void konfirmasiHapusSurat()}
      />

      <DialogKonfirmasiHapus
        terbuka={konfirmasiHapusMassalSurat}
        judulItem={`${seleksiSurat.jumlahTerpilih} layanan surat terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setKonfirmasiHapusMassalSurat(false)}
        onKonfirmasi={() => void jalankanHapusMassalSurat()}
      />
    </div>
  );
}
