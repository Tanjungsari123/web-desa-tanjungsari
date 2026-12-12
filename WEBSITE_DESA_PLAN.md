# Rencana Pembangunan Website Desa Tanjungsari

File ini adalah panduan kerja untuk AI agent (Claude Code, Cursor, dll.) yang membangun website secara bertahap. Letakkan di akar repositori dan baca seluruhnya sebelum mulai.

## Cara memakai (untuk pengguna)

Berikan satu tahap per sesi, misalnya:

> Baca `WEBSITE_DESA_PLAN.md`. Kerjakan **Tahap 0 saja**. Setelah selesai, berhenti, ringkas hasilnya, dan tunggu konfirmasi saya.

Setelah hasil tahap dicek dan disetujui, lanjut ke tahap berikutnya dengan cara yang sama.

---

## 1. Konteks proyek

- Tugas KKN: website resmi **Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya**.
- **Tanpa anggaran.** Hanya boleh memakai layanan dan pustaka gratis.
- Setelah KKN selesai, website dipelihara **perangkat desa** yang belum tentu bisa coding. Perawatan harus ringan.
- Pengguna: (1) warga desa secara umum (mayoritas mengakses lewat HP, kondisi sinyal internet di desa stabil/aman); (2) pihak luar (kecamatan, kampus, pengunjung, pembeli produk lokal).
- **Logo, foto, dan data resmi belum ada.** Gunakan placeholder dan data contoh dulu, diganti saat bahan terkumpul.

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
| Styling | Tailwind CSS | Cepat dan konsisten |
| Routing | React Router | 5 halaman publik + area admin |
| Ikon | Font Awesome Free (Solid), satu warna per ikon | Preferensi pengguna; bentuk padat mudah terbaca |
| Hosting | Cloudflare Pages (kompatibel preview di Vercel) | Gratis untuk instansi & UMKM, *unlimited bandwidth*, mendukung rute SPA & domain `.desa.id` |
| Backend | Supabase (mulai Tahap 4) | Login admin, database, penyimpanan gambar |
| Data awal | JSON dummy lokal | Tampilan bisa dikerjakan tanpa backend |

## 4. Struktur folder

```
src/
  components/      # Header, Footer, Hero, kartu pengumuman, dll.
  pages/           # Beranda, Profil, Berita, LayananSurat, Kontak, admin/
  data/            # JSON dummy (sementara)
  lib/             # lapisan data (getBerita, getStatistik, ...), klien Supabase (nanti)
  styles/
public/            # gambar, favicon
supabase/migrations/   # SQL (Tahap 4)
.github/workflows/     # keepalive dan backup (Tahap 6)
```

## 5. Konvensi data

- Halaman **tidak** membaca JSON atau Supabase langsung. Semua lewat fungsi di `src/lib/` (misalnya `getBerita()`). Pada Tahap 4 hanya isi fungsi yang diganti, halaman tidak perlu diubah.
- Data dummy ada di `src/data/*.json`. Selama pengembangan, bagian dummy menampilkan label kecil "Data contoh" yang bisa dimatikan lewat satu konstanta `SHOW_DUMMY_LABEL`.
- Tampilan harus **aman saat data kosong atau gagal dimuat**: pesan yang jelas dan tombol muat ulang, bukan halaman rusak.

## 6. Pedoman tampilan

- **Desain modern & proporsional (jangan terlalu diminimalkan).** Karena sinyal di desa aman, bangun tampilan website instansi yang modern, rapi, dan menarik secara visual sejak awal (tata letak proporsional, *card* dengan hierarki jelas, visual statistik yang bersih)—bukan tampilan kaku/polos—namun tetap mudah dinavigasi semua kalangan.
- **Mobile-first & responsif.** Periksa di lebar 390px, 768px, dan 1280px. Tanpa scroll horizontal.
- Teks isi minimal 16px, kontras memadai, target sentuh minimal 44px.
- Navigasi 5 menu: **Beranda, Profil Desa, Berita, Layanan Surat, Kontak**. Bahasa jelas dan mudah dipahami.
- Tombol WhatsApp adalah aksi utama untuk menghubungi kantor desa.
- Foto asli desa lebih kuat daripada ilustrasi atau foto stok. Sebelum foto ada, pakai placeholder visual yang tetap tertata rapi dan berlabel.
- Palet awal (sementara, simpan sebagai variabel tema agar mudah diganti): hijau tua `#2F5D3A`, krem `#F6F1E7`, teks `#1F2A22`, aksen terakota `#C2571A`.
- Ikon solid satu warna, selalu berdampingan dengan label teks.
- **Catatan:** Tahap 3 tetap disediakan khusus untuk penyempurnaan akhir visual berdasarkan referensi pilihan pengguna serta penggantian aset foto/logo asli.

---

## 7. Tahap pengerjaan

### Tahap 0: Setup dan deploy awal

**Tugas**
- Inisialisasi Vite + React + TypeScript, Tailwind CSS, React Router, dan struktur folder di atas.
- Header (placeholder `[LOGO]`, teks "Desa Tanjungsari", menu 5 item; di HP berupa tombol berlabel "Menu") dan Footer.
- Lima halaman kosong dengan judul masing-masing.
- Git, `.gitignore`, `.env.example`, README singkat berisi cara menjalankan.
- Siapkan konfigurasi rute SPA (`wrangler.jsonc` untuk Cloudflare Workers/Pages, serta kompatibilitas `vercel.json` bila dibutuhkan untuk preview).
- Pandu pengguna men-deploy ke Cloudflare Pages: hubungkan repositori GitHub, perintah build `npm run build`, direktori keluaran `dist`.

**Selesai jika**
- [ ] `npm run build` berhasil
- [ ] Kelima rute terbuka, dan memuat ulang (refresh) di rute mana pun tidak menghasilkan 404 di hosting
- [ ] Website dapat dibuka lewat URL publik

### Tahap 1: Beranda dengan data dummy

**Tugas**: bangun Beranda dengan section berikut, datanya dari lapisan data:
1. **Hero**: judul "Selamat datang di Desa Tanjungsari", satu kalimat, tombol utama "Lihat syarat surat", tautan "Hubungi kantor desa", placeholder foto `[FOTO: suasana desa]`.
2. **Akses cepat**: empat baris besar (Syarat surat, Pengumuman terbaru, Kontak kantor desa, Lokasi dan jam pelayanan).
3. **Pengumuman terbaru**: satu pengumuman utama dan tiga daftar teks, tiap item dengan tanggal.
4. **Desa dalam angka**: jumlah penduduk, KK, dusun, RW (dummy, berlabel contoh).
5. **Kontak dan lokasi**: alamat, jam pelayanan, tombol "Hubungi lewat WhatsApp" (nomor placeholder), placeholder peta.
6. **Footer** dengan "Terakhir diperbarui: [TANGGAL]".

**Selesai jika**
- [ ] Semua section tampil rapi di 390px, 768px, 1280px
- [ ] Tidak ada scroll horizontal
- [ ] Data kosong atau gagal dimuat menampilkan pesan yang aman

### Tahap 2: Halaman lain

**Tugas**
- **Profil Desa**: sejarah singkat, visi misi, daftar perangkat desa (placeholder nama, avatar inisial).
- **Berita**: daftar pengumuman dan halaman detail; variasi tampilan berisi, memuat, kosong, dan gagal memuat.
- **Layanan Surat**: akordeon per jenis surat berisi daftar syarat dan jam pelayanan.
- **Kontak**: alamat, jam, tombol WhatsApp, peta (embed atau placeholder).

**Selesai jika**
- [ ] Semua tautan menu dan tautan antarhalaman berfungsi
- [ ] Setiap halaman punya judul (`<title>`) sendiri
- [ ] Isi dummy tampil di semua halaman

### Tahap 3: Poles tampilan, aksesibilitas, dan performa

**Prasyarat:** minta pengguna memberi **referensi tampilan** (tautan atau tangkapan layar website desa atau instansi yang disukai) dan, bila sudah ada, logo serta foto. Jangan mulai memoles sebelum ini ada.

**Tugas**
- Finalkan palet, tipografi, spasi, dan komponen sesuai referensi.
- Pasang ikon Font Awesome Free Solid yang relevan, selalu berdampingan dengan teks.
- Ganti placeholder dengan logo dan foto asli bila tersedia: konversi ke WebP, ukuran proporsional, `loading="lazy"`.
- Aksesibilitas: urutan heading benar, teks alternatif gambar, fokus keyboard terlihat, kontras lolos WCAG AA.
- SEO dasar: `<title>` dan meta description tiap halaman, Open Graph, favicon, halaman 404 yang ramah.

**Selesai jika**
- [ ] Pengguna menyetujui tampilan di HP dan desktop
- [ ] Skor Lighthouse mobile target di atas 90 untuk Performance, Accessibility, dan Best Practices (laporkan angka aktual)

### Tahap 4: Supabase (database dan lapisan data)

**Prasyarat:** akun Supabase dibuat dengan **email milik desa** (atau setidaknya dapat dialihkan), proyek sudah dibuat, `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` ditaruh di `.env` dan di pengaturan hosting.

**Tugas**
- Buat migrasi SQL di `supabase/migrations/` untuk tabel: `admins`, `berita`, `statistik_penduduk`, `perangkat_desa`, `layanan_surat`.
- Aktifkan **RLS di semua tabel**.
- Isi data awal dari data dummy (seed).
- Ganti isi fungsi di `src/lib/` agar membaca dari Supabase, dengan fallback aman bila gagal.

**Aturan keamanan**
- Pengunjung anonim hanya boleh **membaca** data yang berstatus terbit. Tidak boleh menulis.
- Penulisan hanya untuk admin, dicek terhadap tabel `admins`, bukan sekadar "pengguna yang login".
- Kunci `service_role` **tidak boleh** muncul di kode frontend atau repositori.
- Jangan simpan data pribadi warga (NIK, alamat lengkap, dsb). Hanya data agregat.
- Pendaftaran publik di Auth dimatikan; akun admin dibuat manual.

**Pola SQL (template, tabel lain mengikuti pola yang sama)**

```sql
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create function public.is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;

create table public.berita (
  id bigint generated always as identity primary key,
  judul text not null,
  isi text not null,
  gambar_url text,
  terbit boolean not null default false,
  dibuat_pada timestamptz not null default now()
);
alter table public.berita enable row level security;

create policy "publik baca berita terbit" on public.berita
  for select to anon, authenticated using (terbit);

create policy "admin kelola berita" on public.berita
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
```

**Selesai jika**
- [ ] Dengan kunci `anon`: membaca berita terbit berhasil, membaca draf tidak muncul, menulis ditolak
- [ ] Website tetap tampil benar dengan data dari Supabase
- [ ] Agent melaporkan hasil pengujian RLS tersebut

### Tahap 5: Panel admin

**Tugas**
- Halaman `/admin` dengan login email dan kata sandi (Supabase Auth), pelindung rute (guard), dan tombol keluar.
- CRUD **berita**: judul, isi, gambar, status terbit atau draf.
- Edit **statistik penduduk**, **perangkat desa**, dan **syarat layanan surat**.
- Unggah gambar dikompres di sisi klien dan dibatasi ukurannya (hemat penyimpanan paket gratis).
- Konfirmasi sebelum menghapus, pesan galat yang jelas dalam bahasa Indonesia, dan tampilan sederhana yang ramah perangkat desa.

**Selesai jika**
- [ ] Admin bisa menambah berita dan langsung tampil di Beranda tanpa menyentuh kode
- [ ] Pengunjung biasa tidak bisa mengakses atau memanggil fungsi admin
- [ ] Akun non-admin yang login tetap tidak bisa menulis data

### Tahap 6: Operasional dan serah terima

**Tugas**
- **Keep-alive:** workflow GitHub Actions terjadwal (sekitar tiap 3 hari) yang memanggil satu query ringan ke REST API Supabase, agar proyek gratis tidak dijeda karena tidak aktif. Workflow harus gagal (dan memberi notifikasi) bila responsnya galat.
- **Backup:** workflow mingguan yang mengekspor data (misalnya `supabase db dump --data-only`) dan menyimpannya sebagai artifact di repositori privat. Uji lewat `workflow_dispatch` dan sesuaikan jenis koneksi bila perlu.
- **Panduan admin** 1-2 halaman bergambar: login, tambah berita, edit data, ekspor cadangan, dan apa yang dilakukan bila website kosong.
- **Checklist serah terima:** akun GitHub, Supabase, dan hosting dialihkan ke email desa, 2FA aktif, satu penanggung jawab di desa, satu kontak teknis.

**Selesai jika**
- [ ] Kedua workflow berhasil dijalankan manual
- [ ] Panduan admin tersedia di repositori
- [ ] Checklist serah terima terisi

### Tahap 7 (opsional, setelah website terbukti dipakai)

- Pengaduan warga: formulir dengan proteksi spam (misalnya Cloudflare Turnstile), nama dan kontak opsional, hanya admin yang bisa membaca.
- Potensi desa dan UMKM (foto, tombol hubungi penjual lewat WhatsApp).
- Transparansi APBDes dalam bentuk infografis.
- Galeri kegiatan dan agenda.

---

## 8. Bahan yang perlu diminta ke kantor desa

- [ ] Logo desa (file asli, bukan foto)
- [ ] Nama dan jabatan perangkat desa
- [ ] Nomor WhatsApp resmi kantor desa
- [ ] Alamat lengkap dan jam pelayanan
- [ ] Sejarah singkat, visi, dan misi
- [ ] Daftar syarat tiap jenis surat
- [ ] Rekap data penduduk terbaru (jumlah penduduk, KK, dusun, RW)
- [ ] Foto-foto desa dan kegiatan (dengan izin, terutama bila memuat wajah warga)
- [ ] Beberapa pengumuman atau berita awal

## 9. Data awal yang sudah diketahui (verifikasi dulu)

- Dokumen LKIP Kecamatan Sukaresik 2025 mencatat kecamatan terdiri dari 8 desa dan menyebut jumlah KK Desa Tanjungsari sebanyak 1.677. **Verifikasi ke kantor desa** sebelum ditampilkan sebagai data resmi.
- Sumber data lain untuk perbandingan: publikasi *Sukaresik Dalam Angka* dari BPS Kabupaten Tasikmalaya.

## 10. Catatan keputusan

Isi saat ada perubahan dari rencana ini (tanggal, keputusan, alasan).

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-10 | Desain web dibuat modern secara umum, tidak diminimalkan secara drastis | Sinyal internet di Desa Tanjungsari aman/stabil; tampilan harus menarik dan layak sebagai portal resmi bagi warga maupun pihak luar, sembari tetap menjaga keterbacaan. |
| 2026-12-10 | Tetap memakai Cloudflare Pages sebagai hosting utama (dibanding Vercel) | Paket gratis Cloudflare Pages mengizinkan penggunaan organisasi/instansi & UMKM (Vercel Hobby terbatas personal/non-komersial), *unlimited bandwidth*, dan mudah dihubungkan ke domain `.desa.id`. Konfigurasi SPA tetap disiapkan agar kompatibel jika ingin preview di Vercel. |
| 2026-12-12 | Palet warna diperbarui ke skema 60-30-10 *Clean Natural Sage* dengan dukungan *adaptive dark mode* (`prefers-color-scheme: dark`) | Menggantikan palet krem-terakota awal yang terasa berat; aturan 60-30-10, skala brand `50–950`, netral bertint hijau, warna semantik terpisah, dan kontras WCAG 2.2 AA membuat portal lebih modern dan nyaman di mode terang maupun gelap. |
| 2026-12-12 | Tipografi editorial (`Fraunces` untuk judul + `Plus Jakarta Sans` untuk isi) dibundel lokal via `@fontsource` | Memberi hierarki editorial yang tegas dan rapi sambil menghindari ketergantungan jaringan eksternal sehingga performa Lighthouse tetap tinggi. |
| 2026-12-12 | Memakai foto ilustrasi dari API publik (`picsum.photos` WebP) + logo monogram SVG sementara | Logo dan foto resmi desa belum tersedia; foto sementara tetap dilabeli "Ilustrasi contoh" lewat `SHOW_DUMMY_LABEL` hingga aset resmi diserahkan. |
| 2026-12-12 | Akses Panel Admin (`/admin`) akan ditautkan di Footer pada Tahap 5 ("Login Perangkat Desa") | Menjaga menu navigasi utama tetap bersih 5 item bagi warga sekaligus memberi pintu masuk jelas bagi perangkat desa setelah fitur `/admin` selesai dibangun. |
