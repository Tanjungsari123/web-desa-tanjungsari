# Website Resmi Desa Tanjungsari

Website resmi informasi publik dan panduan layanan warga **Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya**.

## Fitur Utama

- **Beranda (`/`):** Hero berilustrasi, akses cepat layanan warga, pengumuman terbaru, ringkasan peta batas wilayah desa, desa dalam angka, potensi desa, dan informasi kontak.
- **Profil & Pemerintahan:** Sejarah singkat, Visi & Misi (`/profil`), Bagan Pohon Struktur Perangkat Desa interaktif + tab **Foto Struktur Cetak** (`/perangkat-desa`), serta halaman **Lembaga Masyarakat** lengkap dengan logo lembaga (`/lembaga`).
- **Peta Wilayah Desa (`/peta-desa`):** Peta interaktif **Leaflet + OpenStreetMap** dengan garis poligon batas administratif Desa Tanjungsari (GeoJSON statis), filter kategori titik berikon SVG, panel direktori lokasi berpencarian, dan tabel batas wilayah.
- **Statistik & Infografis (`/statistik`):** Visualisasi grafik SVG responsif (donut gender, kelompok usia, sebaran dusun, tingkat pendidikan, dan pekerjaan utama) yang mendukung mode terang & gelap.
- **Potensi Desa:** Katalog **UMKM Unggulan** (`/umkm`) dengan pencarian, filter kategori, paginasi, modal detail, & tombol WhatsApp; serta **Wisata Desa** (`/wisata`) yang terhubung langsung ke titik lokasi di peta desa.
- **Informasi & Pelayanan:** **Berita & Pengumuman** (`/berita`, `/berita/:id`) mendukung format *rich text* aman dari XSS, panduan syarat **Layanan Surat** (`/layanan-surat`), dan halaman **Kontak & Lokasi** (`/kontak`).
- **Panel Admin (`/admin`):** Pengelolaan tanpa koding untuk 8 modul (Ringkasan, Berita Rich Text, UMKM, Wisata, Statistik, Perangkat & Lembaga, Profil & Pemilih Titik Peta Interaktif, serta Layanan Surat & Kontak), lengkap dengan kompresi foto WebP otomatis (maks 2 MB) dan kotak pencarian di tiap daftar.
- **Tema Terang / Gelap:** Default mode terang dengan palet 60-30-10 *Clean Natural Sage* (WCAG 2.2 AA) dan sakelar tema manual di navigasi.

## Teknologi Utama

- **Vite + React + TypeScript**
- **Tailwind CSS** dengan CSS variables di `src/styles/index.css`
- **React Router** (SPA)
- **Leaflet + OpenStreetMap** & GeoJSON statis
- **Font Awesome Free (Solid)** + **Fraunces & Plus Jakarta Sans** lokal (`@fontsource`)
- **Supabase** (Auth Admin, Database ber-RLS, Storage `media-desa`)
- **Cloudflare Workers** (hosting statis gratis tanpa batas bandwidth) & **GitHub Actions** (keep-alive tiap 3 hari + backup mingguan data publik)

## Struktur Folder

```text
src/
  components/        # Komponen bersama (Header, Footer, Peta, Grafik, Bagan, Pager, dll.)
  components/admin/  # Panel pengelolaan /admin (8 modul + Rich Text + Pemilih Peta)
  pages/             # Halaman publik & admin/HalamanAdmin.tsx
  data/              # JSON cadangan lokal & GeoJSON batas wilayah desa
  lib/               # Lapisan data Supabase, paginasi, sanitasi berita, SEO, tema
  styles/            # Design tokens 60-30-10, tipografi, pattern SVG
scripts/             # Uji RLS, keep-alive Supabase, dan backup data publik
supabase/            # Migrasi SQL, kebijakan RLS, dan seed uji pager
.github/workflows/   # Otomasi keep-alive (3 hari) & backup mingguan (Artifact 90 hari)
docs/                # Panduan Admin, Checklist Serah Terima, Daftar Konfirmasi, HTML siap cetak
```

## Perintah Pengembangan

Pastikan **Node.js** (versi 18 ke atas, direkomendasikan 20) sudah terpasang.

```bash
npm install                # Pasang dependensi
npm run dev                # Jalankan server lokal
npm run lint               # Periksa kualitas kode (ESLint)
npm run build              # Type-check & build produksi ke dist/
npm run preview            # Pratinjau hasil build produksi
npm run test:rls           # Uji keamanan RLS Supabase dengan anon key
npm run keepalive:supabase # Uji ping keep-alive Supabase
npm run backup:publik      # Uji ekspor 10 tabel publik ke backup-output/
```

## Dokumentasi Operasional & Serah Terima

- [Panduan Admin](docs/PANDUAN_ADMIN.md): cara login, kelola 8 menu `/admin`, ganti foto/logo, unduh backup, dan atasi kendala.
- [Checklist Serah Terima & Domain `.desa.id`](docs/CHECKLIST_SERAH_TERIMA.md): pengalihan akun, aktivasi GitHub Actions Secrets, pembersihan data uji, dan panduan domain `.desa.id`.
- [Daftar Konfirmasi ke Pihak Desa](docs/DAFTAR_KONFIRMASI_KE_DESA.md): daftar cek pertanyaan & berkas resmi untuk rapat dengan Kantor Desa Tanjungsari.
- [Versi Cetak A4 (HTML -> PDF)](docs/panduan-cetak-admin.html): gabungan ketiga dokumen di atas siap cetak dengan tombol **Cetak / Simpan sebagai PDF**.

## Deploy & Aktivasi Otomasi

1. **Hosting Cloudflare Workers:** terhubung ke branch `main` dengan perintah build `npm run build` dan direktori output `dist`. Konfigurasi `wrangler.jsonc` (`not_found_handling: "single-page-application"`) menjaga seluruh rute SPA berjalan lancar saat di-refresh.
2. **GitHub Actions Secrets:** buka **Settings -> Secrets and variables -> Actions** di GitHub, lalu tambahkan `SUPABASE_URL` dan `SUPABASE_ANON_KEY` (hanya kunci publik **anon/publishable**, bukan `service_role`). Setelah itu jalankan uji manual lewat tab **Actions -> Run workflow**.
