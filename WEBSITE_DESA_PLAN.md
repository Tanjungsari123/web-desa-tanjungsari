# Rencana Pembangunan Website Desa Tanjungsari

File ini adalah panduan kerja untuk AI agent (Claude Code, Cursor, Antigravity, dll.) yang membangun website secara bertahap. Letakkan di akar repositori dan baca seluruhnya sebelum mulai.

## Cara memakai (untuk pengguna)

Berikan satu tahap per sesi, misalnya:

> Baca `WEBSITE_DESA_PLAN.md`. Kerjakan **Tahap 3 saja**. Setelah selesai, berhenti, ringkas hasilnya, dan tunggu konfirmasi saya.

Setelah hasil tahap dicek dan disetujui, lanjut ke tahap berikutnya dengan cara yang sama.

---

## 1. Konteks proyek

- Tugas KKN: website resmi **Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya**.
- **Tanpa anggaran.** Hanya boleh memakai layanan dan pustaka gratis.
- Setelah KKN selesai, website dipelihara **perangkat desa** yang belum tentu bisa coding. Perawatan harus ringan.
- Pengguna: (1) warga desa secara umum (mayoritas mengakses lewat HP, kondisi sinyal internet di desa stabil/aman); (2) pihak luar (kecamatan, kampus, pengunjung wisata, pembeli produk UMKM lokal).
- **Logo, foto, dan data resmi belum ada.** Gunakan ilustrasi bertema relevan dan data contoh berlabel jelas dulu, diganti saat bahan resmi terkumpul.

## 2. Aturan kerja untuk AI agent

1. **Satu tahap sekali.** Selesai satu tahap, berhenti, ringkas apa yang dibuat dan cara menjalankannya, lalu tunggu konfirmasi sebelum lanjut.
2. **Jangan menambah fitur di luar tahap** yang diminta.
3. Jika ada keputusan penting yang belum jelas, tanyakan (satu atau dua pertanyaan singkat) daripada menebak.
4. Commit kecil dan bermakna di setiap langkah, dengan pesan commit yang jelas.
5. **Jangan menyimpan rahasia di repositori.** `.env` masuk `.gitignore`; sediakan `.env.example`.
6. **Jangan mengarang data nyata**: nama orang, nomor telepon, alamat, angka resmi. Pakai placeholder seperti `[Nama Kepala Desa]`.
7. Jalankan `npm run build` (dan lint bila ada) sebelum menyatakan tahap selesai. Laporkan jika ada yang gagal.
8. Jelaskan perubahan dengan bahasa sederhana. Proyek ini akan dipelajari mahasiswa dan diwariskan ke perangkat desa.
9. Tulis kode sederhana dan mudah dibaca. Hindari kerumitan yang tidak perlu.

## 3. Keputusan teknis (boleh diubah, catat di bagian 10)

| Bagian | Pilihan | Alasan |
|---|---|---|
| Framework | Vite + React + TypeScript | Umum, mudah dipelajari, hasil build statis |
| Styling & Tema | Tailwind CSS + CSS Variables (`oklch` / 60-30-10) + Toggle Light/Dark (`localStorage`) | Konsisten, kontras lolos WCAG 2.2 AA, pengguna bebas memilih mode terang/gelap |
| Tipografi | `Fraunces` (judul) + `Plus Jakarta Sans` (isi/UI) via `@fontsource` | Hierarki editorial tegas tanpa bergantung jaringan font eksternal |
| Routing | React Router | Halaman publik lengkap + area admin (`/admin`) |
| Ikon & Vektor | Font Awesome Free (Solid) satu warna + SVG Vektor & Pattern Kustom | Ikon padat mudah terbaca; ornamen vektor & pattern ringan tanpa file berat |
| Peta Interaktif | Leaflet + OpenStreetMap (`leaflet` / `react-leaflet`) + GeoJSON statis | 100% gratis tanpa API key, mendukung poligon batas wilayah desa & filter titik |
| Grafik Statistik | Komponen Grafik SVG Responsif (Donut & Bar) | Ringan, tanpa pustaka berat, patuh tema terang/gelap & ramah HP |
| Hosting | Cloudflare Workers/Pages (kompatibel preview di Vercel) | Gratis untuk instansi & UMKM, *unlimited bandwidth*, mendukung rute SPA & domain `.desa.id` |
| Backend | Supabase (mulai Tahap 8) | Login admin, database ber-RLS, penyimpanan gambar |
| Data awal | JSON dummy lokal + GeoJSON statis | Tampilan dan interaksi bisa diselesaikan penuh sebelum disambung ke Supabase |

## 4. Struktur folder

```text
src/
  components/      # Header (dropdown + toggle tema), Footer, Modal, Grafik, Peta, Vektor, dll.
  pages/           # Beranda, Profil, Lembaga, PetaDesa, UMKM, Wisata, Berita, BeritaDetail,
                   # Statistik, LayananSurat, Kontak, NotFound, admin/
  data/            # JSON dummy & GeoJSON batas wilayah desa
  lib/             # lapisan data (getBerita, getStatistik, getUmkm, ...), tema, SEO, klien Supabase
  styles/          # token warna 60-30-10, tipografi, pattern SVG, utilitas komponen
public/            # favicon, robots.txt, aset publik
supabase/migrations/   # SQL & kebijakan RLS (Tahap 8)
.github/workflows/     # keepalive dan backup (Tahap 10)
```

## 5. Konvensi data

- Halaman **tidak** membaca JSON atau Supabase langsung. Semua lewat fungsi di `src/lib/` (misalnya `getBeritaTerbit()`, `getUmkm()`, `getStatistikLengkap()`). Pada Tahap 8 hanya isi fungsi di `src/lib/` yang diganti ke Supabase.
- Konstanta `SHOW_DUMMY_LABEL` mengontrol **satu strip pemberitahuan tipis** di tingkat situs (bukan lencana berulang di setiap kartu, agar tampilan bersih dari kesan *AI slop*).
- Poligon batas wilayah desa disimpan sebagai file GeoJSON statis (agar perangkat desa tidak terbebani mengedit koordinat poligon), sedangkan titik lokasi penting (Balai Desa, UMKM, Wisata, Fasilitas) diambil dari lapisan data.
- Tampilan harus **aman saat data kosong atau gagal dimuat**: pesan jelas, ilustrasi vektor ringan, dan tombol muat ulang.

## 6. Pedoman tampilan (Editorial Tegas & Anti-AI-Slop)

- **Hindari ciri "AI Slop":**
  - **Tanpa *pill-badge* berlatar transparan** di atas setiap judul. Gunakan *kicker text* tegas (`uppercase`, huruf kecil berjarak/tracked, dengan garis tipis pendek bila perlu).
  - **Sudut tegas / *micro-radius* (`4px–6px`)** pada kartu, tombol, foto, dan kotak dialog—jangan menggunakan `rounded-2xl` / `rounded-3xl` / `rounded-full` secara seragam di semua elemen.
  - **Kurangi kotak-ikon berwarna lembut** yang berulang di tiap kartu; gunakan tipografi, angka, foto relevan, dan garis pemisah tipis (`1px hairline`) sebagai pembentuk struktur utama.
  - **Satu strip tipis `"Mode Data Contoh"`** di bagian atas/bawah halaman selama pengembangan, bukan menempelkan belasan badge kuning di tiap kartu.
- **Identitas Visual Lokal (Desa Tanjungsari, Tasikmalaya):**
  - Gunakan **pattern SVG latar sangat halus (opasitas 4–6%)** bermotif kontur topografi perdesaan & anyaman tipis khas Tasikmalaya pada area terpilih (Hero, kepala halaman, banner aksen)—tidak mengganggu keterbacaan teks.
  - Tambahkan **desain vektor garis/siluet bersih** bertema lanskap sawah, perbukitan, dan balai desa sebagai aksen tepi section terpilih serta tampilan *empty state*.
- **Palet 60-30-10 & Toggle Light/Dark Mode:**
  - Tema *Clean Natural Sage & Warm Off-White* (`#FAFBF9` 60%, `#FFFFFF` & `#F1F5F2` 30%, `#1F5137` 10%) dan mode gelap lembut (`#0F1411` / `#171E1A` / `#4EA879`), dilengkapi **tombol toggle Light/Dark Mode di Navbar** (tersimpan di `localStorage`).
- **Navigasi Utama dengan Dropdown:**
  - `Beranda`
  - `Profil Desa ▾` (*Sejarah & Visi Misi*, *Struktur Perangkat Desa*, *Lembaga Masyarakat*, *Peta Wilayah Desa*)
  - `Potensi Desa ▾` (*UMKM Unggulan*, *Wisata Desa*)
  - `Informasi ▾` (*Berita & Pengumuman*, *Statistik & Infografis*)
  - `Layanan Surat`
  - `Kontak`
  - *(Ditambah tombol Toggle Tema di kanan Header, serta tautan kecil "Login Perangkat Desa" di Footer pada Tahap 9).*
- **Foto Kartu Berita & Potensi:** Setiap kartu berita (baik di Beranda maupun halaman Berita), UMKM, dan Wisata **wajib memiliki foto ilustrasi bertema relevan** (pertanian, pelayanan warga, gotong royong, kerajinan/anyaman, kuliner, alam desa) dengan rasio proporsional dan `loading="lazy"`.
- **Mobile-first & Aksesibilitas WCAG 2.2 AA:** Rapi tanpa scroll horizontal di `390px`, `768px`, dan `1280px`; teks isi ≥ `16px`; target sentuh ≥ `44px`; kontras teks ≥ `4.5:1`.

---

## 7. Urutan Tahap Pengerjaan

### Riwayat Tahap Fondasi (Sudah Selesai)
- [x] **Tahap 0 — Setup dan deploy awal:** Vite + React + TS + Tailwind + Router + deploy Cloudflare Workers/Pages aktif.
- [x] **Tahap 1 — Beranda awal dengan data dummy:** Struktur dasar lapisan data `src/lib/` dan section utama Beranda.
- [x] **Tahap 2 — Halaman publik dasar:** Halaman awal Profil, Berita + Detail, Layanan Surat (akordeon), dan Kontak, ditambah pondasi font lokal, SEO `usePageMeta`, dan halaman 404.

---

### Tahap 3: Overhaul Visual Anti-AI-Slop, Toggle Tema, Navbar Dropdown, Pattern & Foto Berita Relevan

**Tugas**
- Terapkan sistem **Toggle Light/Dark Mode** manual (berbasis atribut `data-theme="light" | "dark"` pada `<html>` + penyimpanan `localStorage`, dengan default mengikuti preferensi perangkat).
- Perbarui seluruh gaya komponen ke **Editorial Tegas & Bersih**:
  - Ubah sudut elemen ke *micro-radius* (`4px–6px`).
  - Hapus seluruh *pill-badge* berlatar transparan di atas judul dan hapus pengulangan `DummyBadge` di dalam kartu; ganti dengan **satu strip info tipis** di tingkat `Layout` saat `SHOW_DUMMY_LABEL = true`.
  - Bersihkan penggunaan kotak-ikon berwarna yang berlebihan di kartu-kartu.
- Bangun **Header/Navbar baru** dengan dukungan **Dropdown** aksesibel (klik & keyboard `Escape`, serta akordeon rapi di menu HP) untuk *Profil Desa*, *Potensi Desa*, dan *Informasi*, lengkap dengan tombol **Toggle Light/Dark Mode** (siapkan rute placeholder rapi untuk halaman baru yang akan diisi di Tahap 4–7 agar tidak ada menu dropdown yang 404).
- Tambahkan **pattern background SVG tipis** (kontur topografi & anyaman khas Tasikmalaya, opasitas 4–6%) di Hero, kepala halaman, dan blok aksen, serta komponen **ornamen vektor lanskap desa** di section terpilih & `StatusMuatData`.
- Perbarui **kartu Berita** di Beranda (pengumuman utama **dan** ketiga daftar berita pendamping) serta halaman `/berita` agar **semuanya menampilkan foto thumbnail yang relevan** dengan topik kegiatan desa.

**Selesai jika**
- [x] Kesan *AI slop* (pill-badge berulang, sudut bulat besar seragam, kotak-ikon berlebih) hilang di seluruh halaman yang ada
- [x] Toggle Light/Dark Mode di Navbar berfungsi mulus dan pilihan tersimpan saat halaman di-refresh
- [x] Semua dropdown Navbar berfungsi di desktop maupun HP tanpa scroll horizontal
- [x] Semua kartu berita di Beranda dan halaman Berita menampilkan foto bertema relevan
- [x] `npm run lint` dan `npm run build` berhasil

---

### Tahap 4: Bagan Tree Perangkat Desa (Modal Detail) & Halaman Lembaga Masyarakat (`/lembaga`)

**Tugas**
- Perbarui data & tipe `perangkat_desa` dengan tambahan informasi `masa_jabatan`, `kategori_jabatan` (Kepala Desa, Sekretariat, Pelaksana Teknis/Kasi, Kewilayahan/Kepala Dusun), dan `tupoksi` (tugas pokok pelayanan).
- Ganti grid perangkat desa di halaman **Profil Desa (`/profil`)** menjadi **Bagan Pohon Hirarki (Organizational Tree)**:
  - Garis penghubung hirarki tegas di layar desktop (Kepala Desa → Sekretaris Desa → jajaran Kaur & Kasi → Kepala Dusun) dan bagan pohon vertikal berjenjang yang tetap nyaman dibaca di layar HP `390px`.
  - Klik pada kotak pejabat mana pun membuka **Modal Detail Perangkat Desa** (aksesibel keyboard `Escape`, fokus terkunci rapi) berisi avatar/foto, nama, jabatan, masa jabatan, dan rincian *Tupoksi*.
- Bangun data, lapisan `src/lib/lembaga.ts`, dan halaman **Lembaga Masyarakat (`/lembaga`)** untuk BPD, LPM, TP-PKK, Karang Taruna, BUMDes, dan Posyandu, lengkap dengan fungsi lembaga, susunan pengurus placeholder, serta modal rincian peran tiap lembaga.

**Selesai jika**
- [x] Bagan pohon perangkat desa tampil proporsional di `390px`, `768px`, dan `1280px` tanpa memotong teks
- [x] Modal detail perangkat desa dan lembaga masyarakat dapat dibuka/ditutup dengan klik maupun tombol `Escape`
- [x] Halaman `/lembaga` terhubung penuh dari dropdown *Profil Desa* dan lolos `npm run build`

---

### Tahap 5: Peta Wilayah Desa Interaktif & Batas Desa (`/peta-desa` + Section Beranda)

**Tugas**
- Pasang `leaflet` (dan `@types/leaflet`) yang 100% gratis bersama peta dasar OpenStreetMap.
- Siapkan data GeoJSON statis batas wilayah Desa Tanjungsari (`src/data/batas_desa.json` — poligon contoh terukur di area Kec. Sukaresik, Kab. Tasikmalaya yang siap diganti file `.geojson` resmi desa) serta data titik lokasi penting (`src/data/titik_peta.json` & `src/lib/peta.ts`: Balai Desa, Dusun, Fasilitas Umum/Pendidikan/Ibadah, titik UMKM, titik Wisata).
- Bangun komponen **Peta Wilayah Desa** dengan garis poligon batas desa yang jelas, legenda, popup info tiap titik, dan tombol **filter kategori titik**.
- Pasang ringkasan peta batas wilayah di **Beranda** (menggantikan kotak placeholder peta statis) dan bangun halaman penuh **Peta Wilayah Desa (`/peta-desa`)** yang memuat kartu luas wilayah, jumlah dusun, serta tabel batas administratif desa (*Utara, Timur, Selatan, Barat*).

**Selesai jika**
- [x] Peta menampilkan garis batas wilayah desa dan marker titik penting yang bisa difilter kategorinya
- [x] Peta dimuat secara *lazy* sehingga tidak membebani kecepatan awal halaman lain
- [x] Tampil rapi di HP dan desktop tanpa mengganggu scroll halaman, serta `npm run build` berhasil

---

### Tahap 6: Halaman Data Statistik, Infografis, & Grafik Desa (`/statistik`)

**Tugas**
- Perluas data `src/data/statistik.json` dan `src/lib/statistik.ts` mencakup variabel: ringkasan penduduk & KK, perbandingan **Gender (Laki-laki & Perempuan)**, distribusi **Kelompok Usia**, **Pekerjaan Utama**, **Tingkat Pendidikan**, dan **Sebaran Penduduk per Dusun** (seluruhnya angka contoh berlabel jelas).
- Bangun komponen grafik SVG murni yang ringan, responsif, dan kontras di Light/Dark Mode (tanpa pustaka chart berat):
  - **Donut Chart** dengan legenda angka & persentase untuk komposisi Gender.
  - **Horizontal & Vertical Bar Chart** terukur untuk Kelompok Usia, Pekerjaan, Pendidikan, dan Sebaran Dusun.
- Bangun halaman penuh **Statistik & Infografis Desa (`/statistik`)** serta tambahkan tautan menuju infografis lengkap dari section *Desa dalam Angka* di Beranda.

**Selesai jika**
- [x] Kelima visualisasi grafik & infografis tampil akurat, terbaca jelas di HP `390px` maupun desktop, dan mendukung Light/Dark Mode
- [x] Aman saat data statistik kosong atau gagal dimuat
- [x] `npm run lint` dan `npm run build` berhasil

---

### Tahap 7: Halaman Potensi Desa — UMKM Unggulan (`/umkm`) & Wisata Desa (`/wisata`) + Audit Lighthouse

**Tugas**
- Bangun data, `src/lib/umkm.ts`, dan halaman **UMKM Unggulan (`/umkm`)**:
  - Filter kategori (*Semua*, *Kuliner & Olahan Pangan*, *Kerajinan & Anyaman*, *Hasil Pertanian*).
  - Kartu produk dengan foto bertema relevan, kategori, kisaran harga contoh, dan nama pelaku usaha placeholder.
  - **Modal Detail Produk** dengan deskripsi lengkap, lokasi dusun, dan tombol **"Hubungi Penjual lewat WhatsApp"** (aman terhadap nomor placeholder).
- Bangun data, `src/lib/wisata.ts`, dan halaman **Wisata Desa (`/wisata`)**:
  - Kartu destinasi/potensi wisata alam, agrowisata, dan budaya desa dengan foto relevan, ringkasan daya tarik, fasilitas, serta jam kunjung/tiket.
  - **Modal Detail Wisata** beserta tombol tautan langsung ke titik lokasinya di halaman **Peta Wilayah Desa (`/peta-desa`)**.
- Jalankan audit menyeluruh **Lighthouse mobile** untuk memastikan performa, aksesibilitas, *best practices*, dan SEO tetap berada di atas target `90` setelah seluruh halaman publik selesai.

**Selesai jika**
- [x] Halaman `/umkm` (filter + modal + tombol WA) dan `/wisata` (modal + integrasi ke `/peta-desa`) berfungsi penuh
- [x] Skor Lighthouse mobile > 90 untuk Performance, Accessibility, Best Practices, dan SEO (laporkan skor aktual)
- [x] Pengguna menyetujui seluruh tampilan publik di HP dan desktop sebelum masuk ke backend

---

### Tahap 8: Supabase (Database, Migrasi SQL, Seed, & Lapisan Data)

**Prasyarat:** akun Supabase dibuat dengan **email milik desa** (atau dapat dialihkan), proyek sudah dibuat, `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` ditaruh di `.env` lokal dan di pengaturan Cloudflare Workers/Pages.

**Tugas**
- Buat migrasi SQL di `supabase/migrations/` untuk seluruh konten dinamis: `admins`, `info_desa`, `berita`, `statistik_desa`, `perangkat_desa`, `lembaga_desa`, `layanan_surat`, `umkm`, dan `wisata_desa` *(poligon batas wilayah peta tetap dari file GeoJSON statis)*.
- Siapkan bucket Supabase Storage untuk foto berita, UMKM, wisata, dan perangkat desa.
- Aktifkan **RLS di semua tabel** dan isi *seed data* awal dari data contoh.
- Ganti isi fungsi di `src/lib/` agar membaca dari Supabase, dengan *fallback* aman bila koneksi gagal.

**Aturan keamanan**
- Pengunjung anonim hanya boleh **membaca (`SELECT`)** data publik/terbit. Tidak boleh menulis.
- Penulisan (`INSERT`, `UPDATE`, `DELETE`) hanya untuk admin yang terdaftar di tabel `public.admins` melalui fungsi `public.is_admin()`.
- Kunci `service_role` **tidak boleh** muncul di kode frontend atau repositori.
- Jangan simpan data pribadi individu warga (NIK, nomor KK, alamat rumah pribadi). Statistik hanya menyimpan angka rekap/agregat.
- Pendaftaran publik di Supabase Auth dimatikan; akun admin dibuat manual.

**Selesai jika**
- [x] Pengujian RLS dengan kunci `anon` terbukti: baca data terbit berhasil, draf tersembunyi, tulis/hapus ditolak
- [x] Seluruh halaman publik tampil benar membaca data dari Supabase
- [x] Agent melaporkan hasil pengujian RLS tersebut

---

### Tahap 9: Panel Admin (`/admin`) Ramah Perangkat Desa

**Tugas**
- Tambahkan tautan kecil **"Login Perangkat Desa"** di bagian bawah `Footer` menuju `/admin`.
- Halaman `/admin` dengan login email & kata sandi (Supabase Auth), *route guard* pengecekan `is_admin()`, dan tombol keluar.
- Antarmuka pengelolaan tanpa koding yang bersih dan mudah dipahami perangkat desa untuk:
  1. **Berita & Pengumuman** (CRUD + draf/terbit + unggah foto)
  2. **UMKM Unggulan** (CRUD produk, kategori, harga, foto, nomor WA penjual)
  3. **Wisata Desa** (CRUD destinasi, fasilitas, foto, koordinat titik peta opsional)
  4. **Data Statistik & Grafik** (form edit angka kependudukan, gender, usia, pekerjaan, pendidikan, dusun yang langsung memperbarui grafik `/statistik`)
  5. **Perangkat Desa & Lembaga Masyarakat** (edit pejabat, tupoksi, dan pengurus lembaga)
  6. **Syarat Layanan Surat & Info Kontak Desa** (edit berkas syarat surat, alamat, jam pelayanan, nomor WA kantor desa)
- Semua unggahan foto dikompres otomatis ke WebP di sisi klien dan dibatasi ukurannya agar hemat kuota gratis Supabase.
- Konfirmasi sebelum menghapus dan pesan galat bahasa Indonesia yang jelas.

**Selesai jika**
- [x] Admin dapat menambah/mengubah data & foto dan hasilnya langsung tampil di halaman publik tanpa menyentuh kode
- [x] Pengunjung biasa maupun akun login non-admin ditolak akses tulisnya

---

### Tahap 10: Operasional, Otomasi Pemeliharaan, & Serah Terima

**Tugas**
- **Keep-alive:** workflow GitHub Actions terjadwal (tiap 3 hari) yang memanggil query ringan ke REST API Supabase agar proyek gratis tidak dijeda karena tidak aktif, dan gagal/memberi notifikasi bila respons galat.
- **Backup:** workflow mingguan pengekspor data database sebagai artifact di repositori privat (diuji lewat `workflow_dispatch`).
- **Panduan Admin** singkat bergambar dalam bahasa Indonesia: cara login, kelola berita/UMKM/wisata, perbarui angka grafik statistik, ganti foto/logo resmi, serta penanganan bila ada kendala.
- **Checklist Serah Terima:** pengalihan akun GitHub, Supabase, dan Cloudflare ke email resmi desa, pengaktifan 2FA, penunjukan penanggung jawab perangkat desa, dan kontak teknis.

**Selesai jika**
- [ ] Kedua workflow GitHub Actions berhasil diuji manual oleh pemilik repo setelah mengisi Secrets `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (skrip lokal sudah teruji lulus)
- [x] Panduan admin, daftar konfirmasi desa, versi HTML siap cetak, dan checklist serah terima tersedia lengkap di folder `docs/`

---

### Pengembangan Lanjutan (Opsional Pasca-Serah Terima)
- Formulir pengaduan/aspirasi warga dengan proteksi anti-spam Cloudflare Turnstile (hanya bisa dibaca admin).
- Infografis transparansi APBDes tahunan.

---

## 8. Bahan yang perlu diminta ke kantor desa

- [ ] Logo resmi desa / kabupaten (file asli PNG transparan atau SVG)
- [ ] Susunan lengkap perangkat desa (nama, jabatan, masa jabatan, foto opsional) & pengurus lembaga masyarakat (BPD, LPM, PKK, Karang Taruna, BUMDes, Posyandu)
- [ ] Nomor WhatsApp resmi pelayanan kantor desa
- [ ] Alamat lengkap, titik koordinat balai desa, peta/deskripsi batas wilayah desa (Utara, Timur, Selatan, Barat, luas wilayah), dan jam pelayanan
- [ ] Naskah sejarah singkat, visi, dan misi sesuai RPJMDes
- [ ] Daftar persyaratan resmi tiap jenis pengurusan surat warga
- [ ] Rekap agregat data kependudukan terbaru (jumlah penduduk, KK, gender, kelompok usia, pendidikan, pekerjaan, sebaran per dusun)
- [ ] Daftar produk UMKM unggulan warga (nama produk, foto, kisaran harga, kontak WA penjual atas izin pemilik) dan potensi/lokasi wisata desa
- [ ] Foto-foto asli suasana desa dan kegiatan warga (dengan izin), serta beberapa berita/pengumuman awal

## 9. Data awal yang sudah diketahui (verifikasi dulu)

- Dokumen LKIP Kecamatan Sukaresik 2025 mencatat kecamatan terdiri dari 8 desa dan menyebut jumlah KK Desa Tanjungsari sebanyak 1.677. **Verifikasi ke kantor desa** sebelum ditampilkan sebagai data resmi.
- Sumber data pembanding: publikasi *Sukaresik Dalam Angka* dari BPS Kabupaten Tasikmalaya.

## 10. Catatan keputusan

Isi saat ada perubahan dari rencana ini (tanggal, keputusan, alasan).

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-10 | Desain web dibuat modern secara umum, tidak diminimalkan secara drastis | Sinyal internet di Desa Tanjungsari aman/stabil; tampilan harus menarik dan layak sebagai portal resmi bagi warga maupun pihak luar, sembari tetap menjaga keterbacaan. |
| 2026-12-10 | Tetap memakai Cloudflare Workers/Pages sebagai hosting utama (dibanding Vercel) | Paket gratis Cloudflare mengizinkan penggunaan organisasi/instansi & UMKM, *unlimited bandwidth*, dan mudah dihubungkan ke domain `.desa.id`. Konfigurasi `vercel.json` tetap disertakan untuk kompatibilitas. |
| 2026-12-12 | Palet warna 60-30-10 *Clean Natural Sage* dengan dukungan Light & Dark Mode | Menggantikan palet krem-terakota awal; aturan 60-30-10, skala brand `50–950`, netral bertint hijau, warna semantik terpisah, dan kontras WCAG 2.2 AA membuat portal lebih tenang dan nyaman dibaca. |
| 2026-12-12 | Tipografi editorial (`Fraunces` + `Plus Jakarta Sans`) dibundel lokal via `@fontsource` | Memberi hierarki editorial tegas sambil menjaga kecepatan muat tinggi di Lighthouse. |
| 2026-12-12 | Overhaul visual Anti-AI-Slop + Toggle Tema manual + Pattern & Vektor khas Tasikmalaya | Menghapus *pill-badge* transparan berulang, sudut bulat berlebihan (diganti *micro-radius* `4px–6px`), dan kotak-ikon repetitif; menyatukan penanda data contoh menjadi 1 strip tipis; menambah tombol toggle Light/Dark (`localStorage`), pattern SVG kontur/anyaman tipis (4–6%), ornamen vektor lanskap desa, serta foto bertema relevan di semua kartu berita. |
| 2026-12-12 | Perluasan fitur publik & navigasi Dropdown (Tree Perangkat, Lembaga, Peta Batas Desa, Statistik Grafik, UMKM, Wisata) | Menjawab kebutuhan portal desa yang utuh: struktur organisasi berbentuk pohon interaktif bermodal, halaman Lembaga Masyarakat, Peta Wilayah Leaflet + OpenStreetMap dengan poligon batas desa GeoJSON statis, halaman Statistik & Infografis bergrafik SVG, serta halaman UMKM Unggulan & Wisata Desa; seluruh konten dinamis dikelola lewat Supabase & Panel Admin (`/admin`, tautan di Footer) pada Tahap 8-9. |
| 2026-12-22 | Revisi pasca-Tahap 9 (Default Light Mode, Sidebar Admin gelap, Ringkasan Dashboard, Rich Text Berita, Foto Struktur Cetak, Logo Lembaga, Ikon Pin Peta, Pemilih Lokasi Peta Interaktif) | Memudahkan pengelola desa bekerja di Panel Admin, menghilangkan teks penanda simulasi, dan memberi pengalaman baca yang lebih bersih di halaman publik. |
| 2026-12-29 | Tahap 10 untuk repo Public: Keep-Alive & Backup data publik via `anon` key + Dokumentasi siap cetak di `docs/` | Repositori GitHub bersifat Public sehingga backup mingguan hanya mengekspor 10 tabel publik terbit via REST API `anon` key (tanpa `service_role` maupun sandi database) sebagai Artifact 90 hari. Dilengkapi `PANDUAN_ADMIN.md`, `CHECKLIST_SERAH_TERIMA.md` (termasuk panduan domain `.desa.id`), `DAFTAR_KONFIRMASI_KE_DESA.md`, dan `panduan-cetak-admin.html`. |
