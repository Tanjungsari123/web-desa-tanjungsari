-- ============================================================================
-- MIGRASI 05: PEMBARUAN DATA RESMI DARI DOKUMEN PROFIL DESA TANJUNGSARI 2025
-- Sumber: Daftar Isian Potensi Desa dan Kelurahan (Kode PUM 3206392005)
--         Desa Tanjungsari, Kec. Sukaresik, Kab. Tasikmalaya - Bulan Juli 2025
--
-- Jalankan skrip ini di Supabase Dashboard -> SQL Editor agar data di database
-- produksi tersinkronisasi dengan data dokumen Profil Desa 2025.
-- ============================================================================

-- 1. Perbarui tanggal pembaruan pada info_desa
update public.info_desa
set terakhir_diperbarui = 'Juli 2025'
where id = 1;

-- 2. Perbarui sejarah, luas wilayah, ketinggian, dan batas administratif pada profil_desa
update public.profil_desa
set
  sejarah = '[
    "Desa Tanjungsari merupakan salah satu dari delapan desa di Kecamatan Sukaresik, Kabupaten Tasikmalaya, Jawa Barat, yang terbentuk sebagai hasil pemekaran wilayah Desa Tanjungkerta pada tahun 1980. Secara geografis, wilayah desa ini berada pada ketinggian sekitar 500 mdpl, berjarak kurang lebih 3,5 kilometer dari pusat pemerintahan Kecamatan Sukaresik, serta diapit oleh dua aliran sungai utama yakni Sungai Cikidang dan Sungai Citanduy.",
    "Wilayah administratif Desa Tanjungsari terbagi ke dalam empat dusun—yakni Dusun Bojongsoban, Dusun Hegarsari, Dusun Cicalung, dan Dusun Mekarsari—yang saat ini mencakup 9 Rukun Warga (RW) dan 28 Rukun Tetangga (RT) dengan total 5.143 jiwa (1.546 KK) berdasarkan Profil Desa Juli 2025.",
    "Kehidupan sosial ekonomi masyarakat bertumpu kuat pada sektor pertanian tanaman pangan yang didukung jaringan bendungan irigasi bersumber dari Sungai Cikidang hingga bermuara ke Sungai Citanduy. Semangat gotong royong dan kelembagaan warga telah mengakar lama, ditandai antara lain oleh berdirinya Kelompok Tani \"Sukarakatiga\" sejak tahun 1992, gerakan Dasawisma TP-PKK, serta Karang Taruna desa yang berdiri sejak tahun 2007."
  ]'::jsonb,
  luas_hektare = 316.19,
  ketinggian_mdpl = 500,
  batas_administratif = '[
    {
      "arah": "Utara",
      "berbatasan_dengan": "Desa Puteran",
      "wilayah_induk": "Kecamatan Pagerageung, Kab. Tasikmalaya",
      "penanda_batas": "Batas wilayah utara dengan Kecamatan Pagerageung"
    },
    {
      "arah": "Timur",
      "berbatasan_dengan": "Sungai Citanduy",
      "wilayah_induk": "Kabupaten Ciamis",
      "penanda_batas": "Aliran Sungai Citanduy"
    },
    {
      "arah": "Selatan",
      "berbatasan_dengan": "Desa Sukaresik",
      "wilayah_induk": "Kecamatan Sukaresik, Kab. Tasikmalaya",
      "penanda_batas": "Aliran Sungai Cikidang & batas Desa Sukaresik"
    },
    {
      "arah": "Barat",
      "berbatasan_dengan": "Desa Sukapancar",
      "wilayah_induk": "Kecamatan Sukaresik, Kab. Tasikmalaya",
      "penanda_batas": "Batas wilayah barat di Kecamatan Sukaresik"
    }
  ]'::jsonb
where id = 1;

-- 3. Perbarui rekapitulasi kependudukan & demografi pada statistik_desa
update public.statistik_desa
set
  jumlah_penduduk = 5143,
  jumlah_kk = 1546,
  jumlah_dusun = 4,
  jumlah_rw = 9,
  luas_wilayah_ha = 316.19,
  terakhir_diperbarui = 'Juli 2025',
  keterangan = 'Sumber: Dokumen Daftar Isian Potensi Desa dan Kelurahan (Prodeskel) Desa Tanjungsari Bulan Juli Tahun 2025 (Kode PUM 3206392005; cakupan 4 Dusun, 9 RW, dan 28 RT).',
  gender = '{"laki_laki": 2641, "perempuan": 2502}'::jsonb,
  kelompok_usia = '[
    {"label": "0 - 14 Thn", "jumlah": 1090, "keterangan": "Usia anak-anak dan pelajar pendidikan dasar (0-12 bulan s.d. 14 tahun)"},
    {"label": "15 - 24 Thn", "jumlah": 821, "keterangan": "Usia remaja, pemuda, dan pendidikan menengah/tinggi"},
    {"label": "25 - 44 Thn", "jumlah": 1256, "keterangan": "Kelompok usia produktif dewasa muda"},
    {"label": "45 - 64 Thn", "jumlah": 969, "keterangan": "Kelompok usia produktif dewasa madya"},
    {"label": "65+ Thn", "jumlah": 460, "keterangan": "Warga lanjut usia (65 tahun hingga di atas 75 tahun)"}
  ]'::jsonb,
  sebaran_dusun = '[]'::jsonb,
  tingkat_pendidikan = '[
    {"label": "Tidak Tamat SLTP (Usia 18-56)", "jumlah": 1971, "keterangan": "Warga usia 18-56 tahun tidak tamat SLTP (L: 1.056, P: 915)"},
    {"label": "Sedang Sekolah (Usia 7-18)", "jumlah": 922, "keterangan": "Anak & remaja usia 7-18 tahun yang sedang menempuh sekolah (L: 442, P: 480)"},
    {"label": "Tidak Tamat SLTA (Usia 18-56)", "jumlah": 460, "keterangan": "Warga usia 18-56 tahun tidak tamat SLTA (L: 243, P: 217)"},
    {"label": "Tamat SD / Sederajat", "jumlah": 292, "keterangan": "Tamat pendidikan dasar SD/MI sederajat (L: 198, P: 94)"},
    {"label": "Belum TK & Tidak Sekolah", "jumlah": 142, "keterangan": "Usia 3-6 thn belum masuk TK (127 jiwa) & usia 18-56 thn tidak pernah sekolah (15 jiwa)"},
    {"label": "Tidak Tamat SD (Usia 18-56)", "jumlah": 124, "keterangan": "Warga usia 18-56 tahun tidak tamat SD (L: 56, P: 68)"},
    {"label": "Sedang TK / Play Group", "jumlah": 102, "keterangan": "Anak usia 3-6 tahun yang sedang TK/RA/Play Group (L: 54, P: 48)"},
    {"label": "Tamat Diploma (D-1 & D-2)", "jumlah": 53, "keterangan": "Lulusan D-1 (15 jiwa) dan D-2 (38 jiwa)"},
    {"label": "Tamat SMA / Sederajat", "jumlah": 23, "keterangan": "Tamat pendidikan menengah atas SMA/MA sederajat (L: 15, P: 8)"},
    {"label": "Tamat SMP / Sederajat", "jumlah": 18, "keterangan": "Tamat pendidikan menengah pertama SMP/MTs sederajat (L: 11, P: 7)"}
  ]'::jsonb,
  pekerjaan_utama = '[
    {"label": "Buruh Tani", "jumlah": 1129, "keterangan": "Pekerja sektor pertanian tanaman pangan (L: 1.073, P: 56)"},
    {"label": "Petani", "jumlah": 842, "keterangan": "Petani penggarap sawah dan lahan kebun desa (L: 561, P: 281)"},
    {"label": "Pegawai Negeri Sipil (PNS)", "jumlah": 67, "keterangan": "Aparatur Sipil Negara (L: 35, P: 32)"},
    {"label": "Pedagang Keliling", "jumlah": 29, "keterangan": "Pelaku usaha perdagangan keliling warga (L: 17, P: 12)"},
    {"label": "Pembantu Rumah Tangga", "jumlah": 19, "keterangan": "Pekerja jasa rumah tangga (P: 19)"},
    {"label": "Pengusaha Kecil", "jumlah": 15, "keterangan": "Pelaku usaha mikro dan kecil di desa (L: 15)"},
    {"label": "Peternak", "jumlah": 11, "keterangan": "Pemilik usaha ternak sapi, kambing, domba, dan unggas (L: 11)"},
    {"label": "TNI, POLRI & Pensiunan", "jumlah": 11, "keterangan": "Anggota TNI (4), POLRI (2), serta Pensiunan TNI/POLRI (5)"},
    {"label": "Karyawan Perusahaan Swasta", "jumlah": 9, "keterangan": "Pekerja sektor perusahaan swasta (L: 5, P: 4)"},
    {"label": "Bidan Swasta & Dukun Terlatih", "jumlah": 7, "keterangan": "Tenaga bidan swasta (5) dan dukun kampung terlatih (2)"},
    {"label": "Pengrajin Industri Rumah Tangga", "jumlah": 5, "keterangan": "Pelaku usaha kerajinan dan industri rumah tangga (L: 5)"}
  ]'::jsonb
where id = 1;

-- 4. Perbarui nama Perangkat Desa yang tercantum di dokumen Profil Desa 2025 & nama 4 dusun
update public.perangkat_desa
set nama = 'Amas, S.E.'
where id = 1 or kategori_jabatan = 'kepala_desa';

update public.perangkat_desa
set nama = 'Jamaludin, S.E.'
where id = 2 or lower(jabatan) = 'sekretaris desa';

update public.perangkat_desa
set nama = 'Hilman Aditya Nugraha'
where id = 6 or lower(jabatan) = 'kasi pemerintahan';

update public.perangkat_desa
set
  nama = '[Nama Kepala Dusun Bojongsoban]',
  jabatan = 'Kepala Dusun Bojongsoban',
  tupoksi = '[
    "Membina ketenteraman, ketertiban, dan kerukunan warga di wilayah Dusun Bojongsoban bersama Ketua RT dan RW.",
    "Mengawasi pelaksanaan pembangunan fisik maupun program kemasyarakatan di lingkungan Dusun Bojongsoban.",
    "Menjembatani aspirasi, pendataan warga, serta pengantar pelayanan administrasi masyarakat Dusun Bojongsoban ke kantor desa."
  ]'::jsonb
where id = 9;

update public.perangkat_desa
set
  nama = '[Nama Kepala Dusun Hegarsari]',
  jabatan = 'Kepala Dusun Hegarsari',
  tupoksi = '[
    "Membina ketenteraman, ketertiban, dan kerukunan warga di wilayah Dusun Hegarsari bersama Ketua RT dan RW.",
    "Mengawasi pelaksanaan pembangunan fisik maupun program kemasyarakatan di lingkungan Dusun Hegarsari.",
    "Menjembatani aspirasi, pendataan warga, serta pengantar pelayanan administrasi masyarakat Dusun Hegarsari ke kantor desa."
  ]'::jsonb
where id = 10;

update public.perangkat_desa
set
  nama = '[Nama Kepala Dusun Cicalung]',
  jabatan = 'Kepala Dusun Cicalung',
  tupoksi = '[
    "Membina ketenteraman, ketertiban, dan kerukunan warga di wilayah Dusun Cicalung bersama Ketua RT dan RW.",
    "Mengawasi pelaksanaan pembangunan fisik maupun program kemasyarakatan di lingkungan Dusun Cicalung.",
    "Menjembatani aspirasi, pendataan warga, serta pengantar pelayanan administrasi masyarakat Dusun Cicalung ke kantor desa."
  ]'::jsonb
where id = 11;

update public.perangkat_desa
set
  nama = '[Nama Kepala Dusun Mekarsari]',
  jabatan = 'Kepala Dusun Mekarsari',
  tupoksi = '[
    "Membina ketenteraman, ketertiban, dan kerukunan warga di wilayah Dusun Mekarsari bersama Ketua RT dan RW.",
    "Mengawasi pelaksanaan pembangunan fisik maupun program kemasyarakatan di lingkungan Dusun Mekarsari.",
    "Menjembatani aspirasi, pendataan warga, serta pengantar pelayanan administrasi masyarakat Dusun Mekarsari ke kantor desa."
  ]'::jsonb
where id = 12;

-- 5. Perbarui susunan pengurus BPD & rincian lembaga kemasyarakatan
update public.lembaga_desa
set
  deskripsi = 'Lembaga beranggotakan 7 orang yang melaksanakan fungsi pemerintahan di tingkat desa sebagai mitra Kepala Desa dalam menampung aspirasi warga, membahas rancangan peraturan desa, serta mengawasi kinerja pemerintahan desa.',
  pengurus = '[
    {"jabatan": "Ketua BPD", "nama": "Tono Wartono"},
    {"jabatan": "Wakil Ketua", "nama": "Peni Andi Permana"},
    {"jabatan": "Sekretaris", "nama": "Saripah Amatilah, S.Pd."},
    {"jabatan": "Anggota BPD", "nama": "Hermansyah"},
    {"jabatan": "Anggota BPD", "nama": "Jajang Saepul Anwar"},
    {"jabatan": "Anggota BPD", "nama": "Dadang Suganda"}
  ]'::jsonb
where id = 1 or upper(singkatan) = 'BPD';

update public.lembaga_desa
set deskripsi = 'Wadah partisipasi warga (dibentuk berdasarkan SK Kepala Desa dengan 10 orang pengurus) dalam merencanakan, menggerakkan swadaya gotong royong, dan mengawal pelaksanaan pembangunan fisik maupun pemberdayaan masyarakat di lingkungan desa.'
where id = 2 or upper(singkatan) = 'LPM';

update public.lembaga_desa
set deskripsi = 'Gerakan kemasyarakatan yang dibentuk berdasarkan SK Kepala Desa dengan 15 orang pengurus (Pokja I s.d. Pokja IV) melalui wadah Dasawisma di Dusun Bojongsoban, Hegarsari, Cicalung, dan Mekarsari untuk memberdayakan keluarga melalui 10 Program Pokok PKK, meliputi pendidikan keluarga, ketahanan pangan rumah tangga, kesehatan, dan kerajinan.'
where id = 3 or upper(singkatan) = 'TP-PKK';

update public.lembaga_desa
set deskripsi = 'Organisasi sosial kepemudaan yang berdiri sejak tahun 2007 (dibentuk berdasarkan SK Kepala Desa dengan 15 orang pengurus) sebagai wadah pengembangan generasi muda desa di bidang olahraga, kesenian, kewirausahaan pemuda, dan aksi tanggap sosial kemasyarakatan.'
where id = 4 or upper(singkatan) = 'KT';

update public.lembaga_desa
set
  deskripsi = 'Badan usaha desa (1 unit usaha aktif dengan 5 orang pengurus dan anggota, berdampingan dengan 4 Kelompok Simpan Pinjam warga) yang dikelola bersama masyarakat dan pemerintah desa untuk mengoptimalkan potensi ekonomi lokal serta memperkuat pendapatan asli desa.',
  pengurus = jsonb_set(
    pengurus,
    '{0}',
    '{"jabatan": "Penasihat (Ex-Officio)", "nama": "Amas, S.E. (Kepala Desa Tanjungsari)"}'::jsonb,
    false
  )
where id = 5 or upper(singkatan) = 'BUMDES';

update public.lembaga_desa
set
  deskripsi = 'Layanan kesehatan dasar berbasis masyarakat yang tersebar pada 8 unit Posyandu di Desa Tanjungsari (didukung 1 unit Puskesmas Pembantu) untuk pemantauan tumbuh kembang balita, kesehatan ibu hamil, serta pemeriksaan lansia.',
  pengurus = jsonb_set(
    pengurus,
    '{3}',
    '{"jabatan": "Kader Posyandu Tiap Dusun", "nama": "[Kader Posyandu Dusun Bojongsoban, Hegarsari, Cicalung, & Mekarsari]"}'::jsonb,
    false
  )
where id = 6 or upper(singkatan) = 'POSYANDU';

-- 6. Perbarui nama 4 dusun & keterangan jumlah fasilitas resmi pada titik_peta
update public.titik_peta
set
  nama = 'Wilayah Dusun Bojongsoban',
  dusun = 'Dusun Bojongsoban',
  keterangan_lokasi = 'Wilayah kerja Kepala Dusun Bojongsoban'
where id = 2;

update public.titik_peta
set
  nama = 'Wilayah Dusun Hegarsari',
  dusun = 'Dusun Hegarsari',
  keterangan_lokasi = 'Wilayah kerja Kepala Dusun Hegarsari'
where id = 3;

update public.titik_peta
set
  nama = 'Wilayah Dusun Cicalung',
  dusun = 'Dusun Cicalung',
  keterangan_lokasi = 'Wilayah kerja Kepala Dusun Cicalung'
where id = 4;

update public.titik_peta
set
  nama = 'Wilayah Dusun Mekarsari',
  dusun = 'Dusun Mekarsari',
  keterangan_lokasi = 'Wilayah kerja Kepala Dusun Mekarsari'
where id = 5;

update public.titik_peta
set
  nama = 'Puskesmas Pembantu & Posyandu Tanjungsari',
  deskripsi = 'Pusat layanan kesehatan dasar warga (1 Puskesmas Pembantu dan jaringan 8 Posyandu di Desa Tanjungsari) untuk pemeriksaan ibu hamil, imunisasi balita, dan lansia.'
where id = 6;

update public.titik_peta
set deskripsi = 'Salah satu dari 14 masjid dan 11 mushola/langgar yang menjadi sarana ibadah utama serta kegiatan keagamaan masyarakat Desa Tanjungsari.'
where id = 7;

update public.titik_peta
set deskripsi = 'Salah satu sarana pendidikan di Desa Tanjungsari (tercatat 3 SD Negeri, 3 MI, 3 TK, 3 RA, 2 MTs/SMP, dan 1 Perpustakaan Desa).'
where id = 8;
