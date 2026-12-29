# Panduan Admin Website Resmi Desa Tanjungsari

Panduan ini dibuat untuk perangkat **Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya** agar dapat memperbarui isi website sehari-hari tanpa perlu menyentuh kode pemrograman.

## 1. Gambaran Singkat Sistem Website

Website ini tersusun dari tiga layanan gratis:

1. **Cloudflare Workers**: menampilkan website publik ke warga dengan alamat resmi yang cepat dan aman (HTTPS).
2. **Supabase**: menyimpan seluruh data dinamis (berita, UMKM, wisata, statistik, perangkat desa, lembaga, titik peta, syarat surat, dan foto).
3. **GitHub**: menyimpan kode sumber website sekaligus menjalankan otomasi pemeliharaan berkala (keep-alive tiap 3 hari dan cadangan data mingguan).

Catatan penting:
- **Jangan pernah** menyimpan data pribadi individu warga seperti NIK, nomor KK, atau alamat rumah pribadi di website ini. Menu Statistik hanya menyimpan angka rekap/agregat.
- Jika memerlukan versi cetak untuk ditempel atau dibagikan di balai desa, buka file `docs/panduan-cetak-admin.html` lewat browser lalu tekan tombol **Cetak / Simpan sebagai PDF**.

---

## 2. Cara Masuk (Login) ke Panel Pengelola

1. Buka website resmi Desa Tanjungsari di komputer atau HP.
2. Gulir ke bagian paling bawah halaman (Footer), lalu klik tautan kecil **Login Perangkat Desa** (atau langsung ketik alamat `/admin` di belakang alamat website).
3. Masukkan **Email Admin** dan **Kata Sandi** yang sudah didaftarkan secara resmi.
4. Klik tombol **Masuk ke Ruang Kerja**.
5. Setelah selesai mengelola konten, selalu klik tombol **Keluar** pada bilah kiri bawah atau pojok atas agar akun tidak disalahgunakan di perangkat umum.

![Layar Login Panel Pengelola Website Desa Tanjungsari](gambar/06-login-admin.png)

> Pendaftaran akun baru dari halaman publik dimatikan demi keamanan. Hanya akun yang terdaftar resmi di tabel `public.admins` Supabase yang dapat menambah, mengubah, atau menghapus data.

---

## 3. Peta Menu Panel Pengelola (`/admin`)

Panel Pengelola memiliki **8 menu utama** pada bilah navigasi kiri (latar hijau gelap):

```text
+----------------------------------------------------------------------+
| PANEL PENGELOLA (/admin)                                             |
+----------------------------------------------------------------------+
|  1. Ringkasan          -> Ikhtisar jumlah data & pintasan tiap menu  |
|  2. Berita             -> Tulis berita (Rich Text), foto, Draf/Terbit|
|  3. UMKM               -> Katalog produk, harga, foto, WA penjual    |
|  4. Wisata             -> Destinasi grid 3x4, fasilitas, titik peta  |
|  5. Statistik          -> Angka rekap yang langsung ubah grafik      |
|  6. Perangkat & Lemb.  -> Bagan pohon, foto cetak, & logo lembaga    |
|  7. Profil & Peta      -> Sejarah, visi misi, & pemilih pin peta     |
|  8. Surat & Kontak     -> Syarat surat, alamat, jam, WA, pita contoh |
+----------------------------------------------------------------------+
```

Setiap halaman daftar di Panel Pengelola sudah dilengkapi **kotak pencarian** di bagian atas agar perangkat desa mudah menemukan data tertentu tanpa menggulir panjang.

---

## 4. Panduan Mengelola Tiap Menu

### Menu 1: Ringkasan
- Menjadi halaman pertama setelah login.
- Menampilkan 6 kartu statistik konten: Berita & Pengumuman, Katalog UMKM, Potensi Wisata, Statistik Kependudukan, Perangkat & Lembaga, serta Peta & Layanan Surat.
- Seluruh kartu dapat langsung diklik untuk berpindah ke menu pengelolaan terkait.
- Bagian bawah menampilkan 5 berita terakhir beserta statusnya (`Terbit` atau `Draf`) dan ringkasan info kontak kantor desa aktif.

### Menu 2: Berita & Pengumuman
1. Klik **Tambah Berita Baru** (atau tekan **Edit** pada berita yang sudah ada).
2. Isi **Judul Berita** dan pilih **Tanggal**.
3. Tulis isi berita menggunakan **Editor Teks Kaya (Rich Text)**. Tersedia tombol format:
   - Subjudul (`H2` / `H3`)
   - Huruf **Tebal**, *Miring*, dan Garis Bawah
   - Daftar butir (bullet) dan daftar bernomor
   - Kutipan penting
4. Unggah **Foto Berita** (format JPG, PNG, atau WebP). Sistem otomatis mengompres gambar menjadi format WebP ringan (maksimal 2 MB) agar kuota penyimpanan tetap hemat.
5. Pilih status:
   - **Draf**: tersimpan aman dan tidak terlihat oleh warga.
   - **Terbit**: langsung tampil di Beranda dan halaman `/berita`.
6. Klik **Simpan**. Untuk menghapus berita lama, klik **Hapus** lalu konfirmasi.

### Menu 3: UMKM Unggulan
1. Pilih menu **UMKM**.
2. Tambah atau edit data: Nama Produk, Kategori (*Kuliner & Olahan Pangan*, *Kerajinan & Anyaman*, *Hasil Pertanian*), Kisaran Harga, Nama Pelaku Usaha, Dusun, Ringkasan, Deskripsi Lengkap, dan Keunggulan.
3. Isi **Nomor WhatsApp Penjual** hanya setelah mendapat izin dari pemilik usaha.
4. Anda dapat menautkan produk ke salah satu **Titik Peta** yang sudah ada agar pengunjung bisa melihat lokasi sentra usahanya di `/peta-desa`.
5. Unggah foto produk yang jelas dan terang, lalu pastikan status **Aktif** dicentang agar tampil di `/umkm`.

### Menu 4: Wisata Desa
1. Pilih menu **Wisata**. Daftar destinasi ditampilkan rapi dalam format **kartu grid 3 kolom x 4 baris** per halaman.
2. Tambah atau edit: Nama Destinasi, Kategori (*Agrowisata*, *Wisata Alam*, *Budaya & Edukasi*), Dusun, Jam Kunjung, Tiket Masuk, Daya Tarik, Fasilitas, dan Foto Destinasi.
3. Centang **Sorotan Utama** pada 1 destinasi unggulan agar tampil besar di bagian atas halaman `/wisata`.
4. Pilih **Titik Peta** terkait supaya tombol lokasi di modal detail langsung menyorot pin destinasi pada `/peta-desa`.

### Menu 5: Statistik & Grafik
1. Pilih menu **Statistik**.
2. Perbarui angka rekap kependudukan:
   - Jumlah Penduduk, Kepala Keluarga (KK), Dusun, RW, dan Luas Wilayah (Ha)
   - Komposisi Gender (Laki-laki & Perempuan)
   - Kelompok Usia, Sebaran per Dusun, Tingkat Pendidikan, dan Pekerjaan Utama
3. Isi **Terakhir Diperbarui** (contoh: `Semester I 2026`) dan **Keterangan Sumber Data**.
4. Klik **Simpan**. Seluruh grafik donat dan grafik batang di halaman `/statistik` serta pita ringkasan di Beranda akan langsung berubah otomatis.

### Menu 6: Perangkat & Lembaga
Menu ini memiliki dua tab utama:

- **Tab Perangkat Desa**:
  - Ubah nama pejabat, jabatan, kategori (Kepala Desa, Sekretariat, Pelaksana Teknis, Kewilayahan), masa jabatan, foto opsional, dan daftar Tugas Pokok (Tupoksi). Data ini membentuk **Bagan Pohon Interaktif** di `/perangkat-desa`.
  - Di tab ini juga tersedia kotak unggah **Foto Struktur Cetak**. Unggah foto papan atau file desain bagan struktur resmi balai desa agar warga bisa melihatnya pada tab *Foto Struktur Cetak* di halaman `/perangkat-desa`.
- **Tab Lembaga Masyarakat**:
  - Kelola BPD, LPM, TP-PKK, Karang Taruna, BUMDes, dan Posyandu beserta deskripsi, tugas pokok, susunan pengurus, dan jadwal layanan.
  - Unggah **Logo Lembaga** (disarankan gambar persegi latar transparan/putih bersih) agar tampil di kartu dan modal halaman `/lembaga`.

### Menu 7: Profil & Peta
Menu ini memiliki dua tab utama:

- **Tab Profil & Batas Wilayah**: edit paragraf Sejarah Singkat, Visi, Misi, Luas Wilayah (Ha), Ketinggian (mdpl), serta tabel Batas Administratif (Utara, Timur, Selatan, Barat).
- **Tab Titik Pin Peta**: tambah, ubah, atau hapus titik lokasi penting (Balai Desa, Dusun, Fasilitas Umum, UMKM, Wisata).
  - Untuk menentukan koordinat, cukup **klik langsung pada peta** atau **geser pin merah** pada kotak **Pemilih Lokasi Peta Interaktif**. Angka lintang (`lat`) dan bujur (`lng`) terisi otomatis di dalam garis batas Desa Tanjungsari.

*(Catatan: garis poligon batas luar desa disimpan pada file statis `src/data/batas_desa.json` agar tidak mudah terubah tanpa sengaja. Hubungi tim teknis jika ada pembaruan batas resmi dari pemerintah.)*

### Menu 8: Layanan Surat & Kontak
- **Tab Informasi Kantor Desa**: perbarui alamat lengkap balai desa, jam buka loket pelayanan, nomor WhatsApp resmi pelayanan, teks deskripsi Beranda, serta foto utama Beranda (**Foto Hero**).
  - Untuk **Tautan Peta Kantor Desa**, Anda boleh menempelkan tautan berbagi Google Maps biasa maupun kode `<iframe>` embed; sistem akan menyesuaikan otomatis.
  - Setelah seluruh data contoh diganti data asli desa, **matikan sakelar "Tampilkan Pita Mode Data Contoh"** agar pita pemberitahuan kuning tipis tidak lagi muncul di bagian atas situs.
- **Tab Syarat Layanan Surat**: tambah, edit, urutkan, atau hapus jenis surat beserta daftar berkas yang perlu dibawa warga ke loket.

---

## 5. Cara Mengganti Logo Resmi Desa & Foto Utama

1. **Foto Utama (Hero) Beranda**: buka `/admin` -> menu **Surat & Kontak** -> tab **Informasi Kantor Desa** -> unggah foto lanskap desa terbaru (disarankan rasio lebar 16:9, ukuran di bawah 2 MB).
2. **Logo Resmi Desa (Header, Footer, & Favicon)**: karena logo resmi tampil di kerangka utama aplikasi dan ikon tab browser, penggantian file logo dilakukan satu kali melalui repositori (`public/` dan komponen `src/components/LogoDesa.tsx`) bersama tim teknis/KKN saat file asli PNG transparan atau SVG dari kantor desa sudah tersedia.

---

## 6. Otomasi Pemeliharaan (Keep-Alive & Cadangan Data)

Proyek gratis Supabase dapat dijeda otomatis bila tidak ada aktivitas selama 7 hari. Agar website tetap aktif dan data aman, repositori ini dilengkapi dua otomasi di **GitHub Actions**:

1. **Keep-Alive Supabase Desa Tanjungsari** (`.github/workflows/supabase-keepalive.yml`):
   - Berjalan otomatis **setiap 3 hari sekali** (pukul 09.00 WIB).
   - Memanggil query ringan ke data publik `info_desa` menggunakan kunci publik `anon`.
   - Jika gagal, GitHub mengirim pemberitahuan ke email pemilik repositori.

2. **Backup Mingguan Data Publik Supabase** (`.github/workflows/supabase-backup.yml`):
   - Berjalan otomatis **setiap minggu** (Minggu pukul 03.00 WIB).
   - Mengekspor 10 tabel publik terbit ke format JSON (`info_desa`, `profil_desa`, `berita`, `statistik_desa`, `perangkat_desa`, `lembaga_desa`, `layanan_surat`, `titik_peta`, `umkm`, `wisata_desa`) beserta `metadata.json` yang mencatat jumlah baris dan daftar tautan foto Storage.
   - Hasil cadangan disimpan di **GitHub Actions Artifacts** selama **90 hari**.

### Cara Mengunduh File Backup Mingguan
1. Buka repositori GitHub proyek ini.
2. Klik tab **Actions**.
3. Di menu kiri, pilih **Backup Mingguan Data Publik Supabase**.
4. Klik salah satu riwayat bertanda centang hijau terbaru.
5. Gulir ke bawah ke bagian **Artifacts**, lalu klik nama `backup-desa-tanjungsari-YYYY-MM-DD` untuk mengunduh file `.zip`.

> **Catatan Penting Batas 60 Hari GitHub Actions:** Pada repositori GitHub yang tidak mengalami pembaruan kode selama 60 hari berturut-turut, GitHub menonaktifkan jadwal otomatis secara sementara. Cukup buka tab **Actions**, pilih workflow terkait, lalu klik tombol **Enable workflow** (dan bisa dilanjutkan klik **Run workflow** untuk menguji langsung).

---

## 7. Penanganan Kendala Umum

| Kendala | Penyebab Umum | Cara Mengatasi |
|---|---|---|
| Tidak bisa login ke `/admin` | Salah email/sandi atau akun belum terdaftar di tabel `public.admins` | Periksa penulisan email dan sandi. Jika lupa sandi, minta admin utama mengatur ulang lewat dashboard Supabase (**Authentication -> Users**). |
| Gagal mengunggah foto | Format file tidak didukung atau ukuran terlalu besar | Gunakan file JPG, PNG, atau WebP (bukan SVG/PDF). Sistem otomatis mengompres, tetapi hindari file asli yang sangat besar (> 15 MB). |
| Perubahan data belum tampak di HP warga | Cache browser masih menyimpan versi lama | Tekan tombol muat ulang (refresh) pada browser atau tutup dan buka kembali tab website. |
| Website gagal memuat data (muncul pesan gagal) | Koneksi internet terganggu atau proyek Supabase gratis sedang dijeda (*paused*) | Coba muat ulang halaman. Jika tetap gagal, login ke dashboard Supabase dan klik **Restore project** jika proyek berstatus *Paused*, lalu cek tab **Actions** di GitHub. |
| Workflow Keep-Alive / Backup gagal | Secret `SUPABASE_URL` atau `SUPABASE_ANON_KEY` belum diisi atau berubah | Cek menu GitHub **Settings -> Secrets and variables -> Actions** dan pastikan kedua kunci tersebut terisi dengan benar (bukan kunci `service_role`). |

---

## 8. Referensi Tampilan Halaman Publik

Berikut tangkapan layar asli tampilan website yang dapat dijadikan acuan saat memeriksa perubahan:

### Beranda
![Tampilan Beranda Website Desa Tanjungsari](gambar/01-beranda.png)

### Berita & Pengumuman
![Tampilan Halaman Berita Desa Tanjungsari](gambar/02-berita.png)

### Katalog UMKM Unggulan
![Tampilan Halaman UMKM Desa Tanjungsari](gambar/03-umkm.png)

### Peta Wilayah Desa
![Tampilan Halaman Peta Wilayah Desa Tanjungsari](gambar/04-peta-desa.png)

### Struktur Perangkat Desa
![Tampilan Halaman Struktur Perangkat Desa Tanjungsari](gambar/05-perangkat-desa.png)
