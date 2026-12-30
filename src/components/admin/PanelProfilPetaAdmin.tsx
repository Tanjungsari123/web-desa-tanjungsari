import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faFloppyDisk,
  faPenToSquare,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import type {
  BatasAdministratifItem,
  KategoriTitikPeta,
} from '../../lib/types';
import {
  DAFTAR_KATEGORI_PETA,
  ambilInfoKategoriPeta,
} from '../../lib/peta';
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

const PemilihLokasiPetaAdmin = lazy(() => import('./PemilihLokasiPetaAdmin'));

const ARAH_BAKU: Array<BatasAdministratifItem['arah']> = [
  'Utara',
  'Timur',
  'Selatan',
  'Barat',
];

function buatBatasDefault(): BatasAdministratifItem[] {
  return ARAH_BAKU.map((arah) => ({
    arah,
    berbatasan_dengan: '',
    wilayah_induk: '',
    penanda_batas: '',
  }));
}

interface FormProfilState {
  sejarah: string[];
  visi: string;
  misi: string[];
  luas_hektare: number;
  ketinggian_mdpl: number;
  catatan_wilayah: string;
  batas_administratif: BatasAdministratifItem[];
}

interface BarisTitikPetaAdmin {
  id: number;
  nama: string;
  kategori: KategoriTitikPeta;
  dusun: string;
  lat: number;
  lng: number;
  deskripsi: string;
  keterangan_lokasi: string;
  urutan: number;
}

const FORM_TITIK_AWAL: Omit<BarisTitikPetaAdmin, 'id'> & {
  id: number | null;
} = {
  id: null,
  nama: '',
  kategori: 'fasilitas',
  dusun: 'Dusun I',
  lat: -7.1365,
  lng: 108.2035,
  deskripsi: '',
  keterangan_lokasi: '',
  urutan: 1,
};

export default function PanelProfilPetaAdmin() {
  const [subTab, setSubTab] = useState<'profil' | 'titik_peta'>('profil');
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  const [formProfil, setFormProfil] = useState<FormProfilState>({
    sejarah: [''],
    visi: '',
    misi: [''],
    luas_hektare: 316.19,
    ketinggian_mdpl: 500,
    catatan_wilayah: '',
    batas_administratif: buatBatasDefault(),
  });

  const [daftarTitik, setDaftarTitik] = useState<BarisTitikPetaAdmin[]>([]);
  const [kataCariTitik, setKataCariTitik] = useState('');
  const [modeFormTitik, setModeFormTitik] = useState(false);
  const [formTitik, setFormTitik] = useState(FORM_TITIK_AWAL);
  const [targetHapusTitik, setTargetHapusTitik] =
    useState<BarisTitikPetaAdmin | null>(null);
  const [konfirmasiHapusMassalTitik, setKonfirmasiHapusMassalTitik] =
    useState(false);
  const [menghapus, setMenghapus] = useState(false);

  const [notifikasi, setNotifikasi] = useState<PesanNotifikasiAdmin | null>(
    null,
  );

  const muatSemua = useCallback(async () => {
    setMemuat(true);
    try {
      const client = await getSupabaseClient();
      const [resProfil, resTitik] = await Promise.all([
        client.from('profil_desa').select('*').eq('id', 1).maybeSingle(),
        client
          .from('titik_peta')
          .select('*')
          .order('urutan', { ascending: true }),
      ]);

      if (resProfil.error) throw resProfil.error;
      if (resTitik.error) throw resTitik.error;

      if (resProfil.data) {
        const p = resProfil.data;
        const sejarahDb = Array.isArray(p.sejarah)
          ? (p.sejarah as string[])
          : [];
        const misiDb = Array.isArray(p.misi) ? (p.misi as string[]) : [];
        const batasDb = Array.isArray(p.batas_administratif)
          ? (p.batas_administratif as BatasAdministratifItem[])
          : [];

        const batasLengkap = ARAH_BAKU.map((arah) => {
          const cocok = batasDb.find((b) => b.arah === arah);
          return (
            cocok ?? {
              arah,
              berbatasan_dengan: '',
              wilayah_induk: '',
              penanda_batas: '',
            }
          );
        });

        const catatanMentah = String(p.catatan_wilayah ?? '');
        const catatanBersih = catatanMentah
          .toLowerCase()
          .includes('simulasi terukur')
          ? ''
          : catatanMentah;

        setFormProfil({
          sejarah: sejarahDb.length > 0 ? sejarahDb : [''],
          visi: String(p.visi ?? ''),
          misi: misiDb.length > 0 ? misiDb : [''],
          luas_hektare: Number(p.luas_hektare ?? 316.19),
          ketinggian_mdpl: Number(p.ketinggian_mdpl ?? 500),
          catatan_wilayah: catatanBersih,
          batas_administratif: batasLengkap,
        });
      }

      setDaftarTitik(
        (resTitik.data ?? []).map((t) => ({
          id: Number(t.id),
          nama: String(t.nama ?? ''),
          kategori: t.kategori as KategoriTitikPeta,
          dusun: String(t.dusun ?? ''),
          lat: Number(t.lat),
          lng: Number(t.lng),
          deskripsi: String(t.deskripsi ?? ''),
          keterangan_lokasi: String(t.keterangan_lokasi ?? ''),
          urutan: Number(t.urutan ?? 1),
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

  const titikTersaring = useMemo(() => {
    const kueri = kataCariTitik.trim().toLowerCase();
    if (!kueri) return daftarTitik;
    return daftarTitik.filter(
      (item) =>
        item.nama.toLowerCase().includes(kueri) ||
        item.dusun.toLowerCase().includes(kueri) ||
        item.deskripsi.toLowerCase().includes(kueri) ||
        item.keterangan_lokasi.toLowerCase().includes(kueri) ||
        ambilInfoKategoriPeta(item.kategori)
          .label.toLowerCase()
          .includes(kueri),
    );
  }, [daftarTitik, kataCariTitik]);

  const seleksiTitik = useSeleksiMassal(
    daftarTitik,
    titikTersaring,
    titikTersaring,
  );

  // --- Operasi Profil & Batas Wilayah ---
  const ubahParagrafSejarah = (indeks: number, nilai: string) => {
    const salinan = [...formProfil.sejarah];
    salinan[indeks] = nilai;
    setFormProfil({ ...formProfil, sejarah: salinan });
  };

  const tambahParagrafSejarah = () => {
    setFormProfil({
      ...formProfil,
      sejarah: [...formProfil.sejarah, ''],
    });
  };

  const hapusParagrafSejarah = (indeks: number) => {
    if (formProfil.sejarah.length <= 1) {
      setFormProfil({ ...formProfil, sejarah: [''] });
      return;
    }
    setFormProfil({
      ...formProfil,
      sejarah: formProfil.sejarah.filter((_, idx) => idx !== indeks),
    });
  };

  const ubahBatas = (
    indeks: number,
    kolom: Exclude<keyof BatasAdministratifItem, 'arah'>,
    nilai: string,
  ) => {
    const salinan = [...formProfil.batas_administratif];
    salinan[indeks] = { ...salinan[indeks], [kolom]: nilai };
    setFormProfil({ ...formProfil, batas_administratif: salinan });
  };

  const simpanProfil = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);

    try {
      const client = await getSupabaseClient();
      const { error } = await client.from('profil_desa').upsert({
        id: 1,
        sejarah: formProfil.sejarah.map((s) => s.trim()).filter(Boolean),
        visi: formProfil.visi.trim(),
        misi: formProfil.misi.map((m) => m.trim()).filter(Boolean),
        luas_hektare: Number(formProfil.luas_hektare) || 0,
        ketinggian_mdpl: Math.round(Number(formProfil.ketinggian_mdpl) || 0),
        catatan_wilayah: formProfil.catatan_wilayah.trim(),
        batas_administratif: formProfil.batas_administratif.map((b) => ({
          arah: b.arah,
          berbatasan_dengan: b.berbatasan_dengan.trim(),
          wilayah_induk: b.wilayah_induk.trim(),
          penanda_batas: b.penanda_batas.trim(),
        })),
      });

      if (error) throw error;

      hapusSemuaCachePublik();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Sejarah, Visi Misi, dan Batas Wilayah Desa berhasil disimpan.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  // --- Operasi Titik Peta ---
  const bukaTambahTitik = () => {
    setNotifikasi(null);
    setFormTitik({
      ...FORM_TITIK_AWAL,
      urutan: daftarTitik.length + 1,
    });
    setModeFormTitik(true);
  };

  const bukaEditTitik = (item: BarisTitikPetaAdmin) => {
    setNotifikasi(null);
    setFormTitik({ ...item });
    setModeFormTitik(true);
  };

  const simpanTitik = async (event: React.FormEvent) => {
    event.preventDefault();
    setMenyimpan(true);
    setNotifikasi(null);
    try {
      const client = await getSupabaseClient();
      const muatan = {
        nama: formTitik.nama.trim(),
        kategori: formTitik.kategori,
        dusun: formTitik.dusun.trim(),
        lat: Number(formTitik.lat),
        lng: Number(formTitik.lng),
        deskripsi: formTitik.deskripsi.trim(),
        keterangan_lokasi: formTitik.keterangan_lokasi.trim(),
        urutan: Number(formTitik.urutan) || 1,
      };

      if (formTitik.id) {
        const { error } = await client
          .from('titik_peta')
          .update(muatan)
          .eq('id', formTitik.id);
        if (error) throw error;
      } else {
        const { error } = await client.from('titik_peta').insert(muatan);
        if (error) throw error;
      }

      hapusSemuaCachePublik();
      await muatSemua();
      setModeFormTitik(false);
      setNotifikasi({
        jenis: 'berhasil',
        teks: formTitik.id
          ? 'Titik lokasi peta berhasil diperbarui.'
          : 'Titik lokasi baru berhasil ditambahkan ke peta desa.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenyimpan(false);
    }
  };

  const jalankanHapusMassalTitik = async () => {
    if (seleksiTitik.jumlahTerpilih === 0) return;
    setMenghapus(true);
    try {
      const daftarId = [...seleksiTitik.idTerpilih];
      const client = await getSupabaseClient();
      const { error } = await client
        .from('titik_peta')
        .delete()
        .in('id', daftarId);
      if (error) throw error;

      hapusSemuaCachePublik();
      setKonfirmasiHapusMassalTitik(false);
      seleksiTitik.bersihkanSeleksi();
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: `${daftarId.length} titik lokasi peta berhasil dihapus secara permanen.`,
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  const konfirmasiHapusTitik = async () => {
    if (!targetHapusTitik) return;
    setMenghapus(true);
    try {
      const client = await getSupabaseClient();
      const { error } = await client
        .from('titik_peta')
        .delete()
        .eq('id', targetHapusTitik.id);
      if (error) throw error;

      hapusSemuaCachePublik();
      setTargetHapusTitik(null);
      await muatSemua();
      setNotifikasi({
        jenis: 'berhasil',
        teks: 'Titik lokasi peta berhasil dihapus.',
      });
    } catch (err) {
      setNotifikasi({ jenis: 'gagal', teks: terjemahkanGalatAdmin(err) });
    } finally {
      setMenghapus(false);
    }
  };

  if (subTab === 'titik_peta' && modeFormTitik) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="kicker-editorial">Formulir Pin Peta Wilayah</p>
            <h2 className="mt-1 text-2xl font-bold text-content">
              {formTitik.id ? 'Edit Titik Lokasi Peta' : 'Tambah Titik Lokasi'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setModeFormTitik(false)}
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
          onSubmit={(e) => void simpanTitik(e)}
          className="card-surface space-y-6 rounded-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Kiri Desktop (7 Kolom): Peta Pemilih Titik Interaktif */}
            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="flex h-[340px] items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-sm text-content-muted">
                    Menyiapkan peta interaktif pemilih koordinat...
                  </div>
                }
              >
                <PemilihLokasiPetaAdmin
                  lat={formTitik.lat}
                  lng={formTitik.lng}
                  kategori={formTitik.kategori}
                  idSedangDiedit={formTitik.id}
                  titikLain={daftarTitik}
                  onChangeKoordinat={(latBaru, lngBaru) =>
                    setFormTitik((lama) => ({
                      ...lama,
                      lat: latBaru,
                      lng: lngBaru,
                    }))
                  }
                />
              </Suspense>
            </div>

            {/* Kanan Desktop (5 Kolom): Isian Detail & Deskripsi Lokasi */}
            <div className="space-y-4 lg:col-span-5">
              <div>
                <label
                  htmlFor="nama-titik"
                  className="block text-sm font-bold text-content"
                >
                  Nama Lokasi / Fasilitas *
                </label>
                <input
                  id="nama-titik"
                  type="text"
                  required
                  value={formTitik.nama}
                  onChange={(e) =>
                    setFormTitik({ ...formTitik, nama: e.target.value })
                  }
                  placeholder="Contoh: Kantor Desa Tanjungsari / Masjid Jami"
                  className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3.5 py-2 text-sm text-content focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="kategori-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Kategori Pin Peta
                  </label>
                  <select
                    id="kategori-titik"
                    value={formTitik.kategori}
                    onChange={(e) =>
                      setFormTitik({
                        ...formTitik,
                        kategori: e.target.value as KategoriTitikPeta,
                      })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  >
                    {DAFTAR_KATEGORI_PETA.map((k) => (
                      <option key={k.kode} value={k.kode}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dusun-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Wilayah Dusun *
                  </label>
                  <input
                    id="dusun-titik"
                    type="text"
                    required
                    value={formTitik.dusun}
                    onChange={(e) =>
                      setFormTitik({ ...formTitik, dusun: e.target.value })
                    }
                    placeholder="Contoh: Dusun I"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lat-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Lintang (Latitude) *
                  </label>
                  <input
                    id="lat-titik"
                    type="number"
                    step="any"
                    required
                    value={formTitik.lat}
                    onChange={(e) =>
                      setFormTitik({
                        ...formTitik,
                        lat: Number(e.target.value),
                      })
                    }
                    placeholder="-7.1365"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lng-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Bujur (Longitude) *
                  </label>
                  <input
                    id="lng-titik"
                    type="number"
                    step="any"
                    required
                    value={formTitik.lng}
                    onChange={(e) =>
                      setFormTitik({
                        ...formTitik,
                        lng: Number(e.target.value),
                      })
                    }
                    placeholder="108.2035"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="patokan-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Patokan Lokasi
                  </label>
                  <input
                    id="patokan-titik"
                    type="text"
                    value={formTitik.keterangan_lokasi}
                    onChange={(e) =>
                      setFormTitik({
                        ...formTitik,
                        keterangan_lokasi: e.target.value,
                      })
                    }
                    placeholder="Contoh: Tepi jalan poros"
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="urutan-titik"
                    className="block text-sm font-bold text-content"
                  >
                    Urutan Direktori
                  </label>
                  <input
                    id="urutan-titik"
                    type="number"
                    min={1}
                    value={formTitik.urutan}
                    onChange={(e) =>
                      setFormTitik({
                        ...formTitik,
                        urutan: Number(e.target.value) || 1,
                      })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="deskripsi-titik"
                  className="block text-sm font-bold text-content"
                >
                  Deskripsi Singkat Lokasi *
                </label>
                <textarea
                  id="deskripsi-titik"
                  required
                  rows={3}
                  value={formTitik.deskripsi}
                  onChange={(e) =>
                    setFormTitik({ ...formTitik, deskripsi: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={() => setModeFormTitik(false)}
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
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Titik Peta'}</span>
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
          <p className="kicker-editorial">Identitas &amp; Geografi Desa</p>
          <h2 className="mt-1 text-2xl font-bold text-content">
            Profil Desa &amp; Titik Peta Wilayah
          </h2>
          <p className="mt-0.5 text-sm text-content-muted">
            Kelola narasi sejarah, visi-misi, batas wilayah, dan pin fasilitas
            pada peta desa.
          </p>
        </div>

        {subTab === 'titik_peta' && (
          <button
            type="button"
            onClick={bukaTambahTitik}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:self-auto"
          >
            <FontAwesomeIcon
              icon={faPlus}
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span>Tambah Titik Lokasi</span>
          </button>
        )}
      </div>

      {/* Sub-Tab */}
      <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        <button
          type="button"
          onClick={() => {
            setSubTab('profil');
            setKataCariTitik('');
            seleksiTitik.bersihkanSeleksi();
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'profil'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Sejarah, Visi Misi, &amp; Batas Wilayah
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('titik_peta');
            setKataCariTitik('');
            setNotifikasi(null);
          }}
          className={`min-h-[40px] rounded border px-4 py-2 text-sm font-semibold transition-colors ${
            subTab === 'titik_peta'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border-strong bg-surface text-content hover:bg-surface-subtle'
          }`}
        >
          Titik Pin Peta ({daftarTitik.length})
        </button>
      </div>

      <NotifikasiAdmin
        pesan={notifikasi}
        onTutup={() => setNotifikasi(null)}
      />

      {memuat ? (
        <div className="card-surface rounded-md p-8 text-center text-sm text-content-muted">
          Memuat data profil &amp; titik peta desa...
        </div>
      ) : subTab === 'profil' ? (
        <form onSubmit={(e) => void simpanProfil(e)} className="space-y-6">
          {/* Baris 2 Kolom: Sejarah Singkat (Kiri) & Visi Misi (Kanan) */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-stretch">
            {/* Sejarah Desa */}
            <section className="card-surface flex h-full flex-col gap-4 rounded-md p-5 sm:p-6">
              <div>
                <h3 className="font-sans text-base font-bold text-content">
                  Sejarah Singkat Desa Tanjungsari
                </h3>
                <p className="text-xs text-content-muted">
                  Setiap kotak teks mewakili satu paragraf pada halaman Profil
                  Desa.
                </p>
              </div>

              <div className="space-y-3">
                {formProfil.sejarah.map((paragraf, indeks) => (
                  <div key={indeks} className="flex items-start gap-2.5">
                    <span className="font-editorial flex h-9 w-8 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface-subtle text-xs font-bold text-primary-text">
                      P{indeks + 1}
                    </span>
                    <textarea
                      rows={4}
                      value={paragraf}
                      onChange={(e) =>
                        ubahParagrafSejarah(indeks, e.target.value)
                      }
                      aria-label={`Paragraf sejarah ${indeks + 1}`}
                      placeholder="Tulis paragraf sejarah desa..."
                      className="min-w-0 flex-1 rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => hapusParagrafSejarah(indeks)}
                      aria-label={`Hapus paragraf ${indeks + 1}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-border-subtle bg-surface text-content-muted hover:border-status-error-border hover:bg-status-error-bg hover:text-status-error-text"
                    >
                      <FontAwesomeIcon
                        icon={faTrash}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={tambahParagrafSejarah}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
                >
                  <FontAwesomeIcon
                    icon={faPlus}
                    className="h-3 w-3 text-primary-text"
                    aria-hidden="true"
                  />
                  <span>Tambah Paragraf Sejarah</span>
                </button>
              </div>
            </section>

            {/* Visi & Misi */}
            <section className="card-surface flex h-full flex-col gap-5 rounded-md p-5 sm:p-6">
              <div>
                <label
                  htmlFor="visi-desa"
                  className="block text-sm font-bold text-content"
                >
                  Visi Pemerintah Desa *
                </label>
                <textarea
                  id="visi-desa"
                  required
                  rows={3}
                  value={formProfil.visi}
                  onChange={(e) =>
                    setFormProfil({ ...formProfil, visi: e.target.value })
                  }
                  className="mt-1.5 w-full rounded border border-border-strong bg-surface p-3 text-sm leading-relaxed text-content focus:border-primary"
                />
              </div>

              <InputDaftarTeks
                label="Misi Pembangunan Desa"
                keterangan="Daftar butir misi resmi Pemerintah Desa Tanjungsari."
                nilai={formProfil.misi}
                onChange={(misi) => setFormProfil({ ...formProfil, misi })}
                placeholder="Tulis poin misi pembangunan desa..."
                labelTambah="Tambah poin misi"
                className="flex-1"
              />
            </section>
          </div>

          {/* Geografi & Batas Wilayah */}
          <section className="card-surface space-y-5 rounded-md p-5 sm:p-6">
            <div>
              <h3 className="font-sans text-base font-bold text-content">
                Geografi &amp; Batas Wilayah Administratif
              </h3>
              <p className="text-xs text-content-muted">
                Ditampilkan pada ringkasan dan tabel batas wilayah di halaman
                Peta Desa.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="luas-profil"
                  className="block text-sm font-bold text-content"
                >
                  Luas Wilayah (Hektare)
                </label>
                <input
                  id="luas-profil"
                  type="number"
                  step="0.01"
                  value={formProfil.luas_hektare}
                  onChange={(e) =>
                    setFormProfil({
                      ...formProfil,
                      luas_hektare: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="mdpl-profil"
                  className="block text-sm font-bold text-content"
                >
                  Ketinggian Rata-rata (mdpl)
                </label>
                <input
                  id="mdpl-profil"
                  type="number"
                  value={formProfil.ketinggian_mdpl}
                  onChange={(e) =>
                    setFormProfil({
                      ...formProfil,
                      ketinggian_mdpl: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="catatan-wilayah"
                  className="block text-sm font-bold text-content"
                >
                  Catatan Peta Wilayah (Opsional)
                </label>
                <input
                  id="catatan-wilayah"
                  type="text"
                  value={formProfil.catatan_wilayah}
                  onChange={(e) =>
                    setFormProfil({
                      ...formProfil,
                      catatan_wilayah: e.target.value,
                    })
                  }
                  placeholder="Kosongkan bila tidak diperlukan"
                  className="mt-1.5 min-h-[42px] w-full rounded border border-border-strong bg-surface px-3 py-2 text-sm text-content focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {formProfil.batas_administratif.map((baris, idx) => (
                <div
                  key={baris.arah}
                  className="space-y-2.5 rounded border border-border-subtle bg-surface-subtle p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-block rounded border border-primary bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground uppercase">
                      Sebelah {baris.arah}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={baris.berbatasan_dengan}
                      onChange={(e) =>
                        ubahBatas(idx, 'berbatasan_dengan', e.target.value)
                      }
                      placeholder="Desa tetangga"
                      aria-label={`Batas ${baris.arah} desa`}
                      className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                    />
                    <input
                      type="text"
                      value={baris.wilayah_induk}
                      onChange={(e) =>
                        ubahBatas(idx, 'wilayah_induk', e.target.value)
                      }
                      placeholder="Kecamatan / Kabupaten"
                      aria-label={`Wilayah induk batas ${baris.arah}`}
                      className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                    />
                  </div>
                  <input
                    type="text"
                    value={baris.penanda_batas}
                    onChange={(e) =>
                      ubahBatas(idx, 'penanda_batas', e.target.value)
                    }
                    placeholder="Penanda alam (sungai, jalan, patok)"
                    aria-label={`Penanda batas ${baris.arah}`}
                    className="min-h-[40px] w-full rounded border border-border-strong bg-surface px-3 py-1.5 text-sm text-content focus:border-primary"
                  />
                </div>
              ))}
            </div>
          </section>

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
              <span>{menyimpan ? 'Menyimpan...' : 'Simpan Profil Desa'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {daftarTitik.length > 0 && (
            <>
              <CariAdminBar
                nilai={kataCariTitik}
                onChange={setKataCariTitik}
                placeholder="Cari nama lokasi, kategori, atau dusun..."
                labelAria="Cari titik lokasi peta"
                jumlahHasil={titikTersaring.length}
                jumlahTotal={daftarTitik.length}
                satuan="titik lokasi"
              />

              <BilahSeleksiMassal
                jumlahTerpilih={seleksiTitik.jumlahTerpilih}
                jumlahTampil={titikTersaring.length}
                jumlahTersaring={titikTersaring.length}
                satuan="titik lokasi"
                semuaTampilTerpilih={seleksiTitik.semuaTampilTerpilih}
                sebagianTampilTerpilih={seleksiTitik.sebagianTampilTerpilih}
                semuaTersaringTerpilih={seleksiTitik.semuaTersaringTerpilih}
                sedangMemproses={menghapus}
                onToggleSemuaTampil={seleksiTitik.toggleSemuaTampil}
                onPilihSemuaTersaring={seleksiTitik.pilihSemuaTersaring}
                onBersihkanSeleksi={seleksiTitik.bersihkanSeleksi}
                onHapusTerpilih={() => setKonfirmasiHapusMassalTitik(true)}
              />
            </>
          )}

          {titikTersaring.length === 0 && daftarTitik.length > 0 ? (
            <div className="card-surface space-y-3 rounded-md p-8 text-center text-sm text-content-muted">
              <p>Tidak ada titik lokasi yang cocok dengan pencarian Anda.</p>
              <button
                type="button"
                onClick={() => setKataCariTitik('')}
                className="inline-flex min-h-[38px] items-center rounded border border-border-strong bg-surface px-4 py-1.5 text-xs font-semibold text-content hover:bg-surface-subtle"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {titikTersaring.map((item) => {
                const infoKat = ambilInfoKategoriPeta(item.kategori);
                const terpilih = seleksiTitik.apakahTerpilih(item.id);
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
                    onChange={() => seleksiTitik.toggleItem(item.id)}
                    labelAria={`Pilih titik lokasi ${item.nama}`}
                  />
                  <span
                    style={{ backgroundColor: infoKat.warnaPin }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded text-white"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                      <path d={infoKat.svgPathIkon} />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-primary-text uppercase">
                      {infoKat.label} &bull; {item.dusun}
                    </p>
                    <h3 className="mt-0.5 font-sans text-base font-bold text-content">
                      {item.nama}
                    </h3>
                    <p className="mt-0.5 text-xs text-content-muted">
                      Koordinat: {item.lat.toFixed(5)}, {item.lng.toFixed(5)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    onClick={() => bukaEditTitik(item)}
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
                    onClick={() => setTargetHapusTitik(item)}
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

      <DialogKonfirmasiHapus
        terbuka={targetHapusTitik !== null}
        judulItem={targetHapusTitik?.nama ?? ''}
        sedangMenghapus={menghapus}
        onBatal={() => setTargetHapusTitik(null)}
        onKonfirmasi={() => void konfirmasiHapusTitik()}
      />

      <DialogKonfirmasiHapus
        terbuka={konfirmasiHapusMassalTitik}
        judulItem={`${seleksiTitik.jumlahTerpilih} titik lokasi peta terpilih`}
        sedangMenghapus={menghapus}
        onBatal={() => setKonfirmasiHapusMassalTitik(false)}
        onKonfirmasi={() => void jalankanHapusMassalTitik()}
      />
    </div>
  );
}
