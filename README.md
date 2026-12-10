# Website Resmi Desa Tanjungsari

Website resmi informasi publik dan panduan layanan warga **Desa Tanjungsari, Kecamatan Sukaresik, Kabupaten Tasikmalaya**.

## Teknologi Utama

- **Vite + React + TypeScript** — kerangka aplikasi frontend cepat dan mudah dipelajari
- **Tailwind CSS** — pengaturan tampilan responsif dengan variabel tema terpusat di `src/styles/index.css`
- **React Router** — navigasi antarmenu tanpa muat ulang halaman penuh (SPA)
- **Font Awesome Free (Solid)** — ikon satu warna berdampingan dengan teks
- **Cloudflare Pages** — layanan hosting gratis tanpa batas bandwidth

## Struktur Folder

```text
src/
  components/   # Komponen antarmuka bersama (Header, Footer, Layout, dll.)
  pages/        # Halaman publik (Beranda, Profil, Berita, LayananSurat, Kontak) & admin/
  data/         # Data JSON dummy sementara selama pengembangan
  lib/          # Lapisan akses data & integrasi Supabase (Tahap 4)
  styles/       # Konfigurasi Tailwind CSS dan variabel palet warna desa
public/         # Aset statis publik dan favicon
```

## Cara Menjalankan di Komputer Lokal

Pastikan **Node.js** (versi 18 ke atas) sudah terpasang.

1. **Pasang dependensi proyek:**
   ```bash
   npm install
   ```

2. **(Opsional, mulai Tahap 4) Siapkan variabel lingkungan:**
   Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

4. **Periksa kualitas kode & hasil build produksi:**
   ```bash
   npm run lint
   npm run build
   npm run preview
   ```

## Panduan Deploy ke Cloudflare Pages

1. Push repositori ini ke GitHub (`git push origin main`).
2. Buka dashboard [Cloudflare](https://dash.cloudflare.com/) → menu **Workers & Pages** → klik **Create** → tab **Pages** → **Connect to Git**.
3. Pilih akun GitHub dan repositori `web-desa-tanjungsari`.
4. Isi pengaturan build:
   - **Production branch:** `main`
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Klik **Save and Deploy**. Konfigurasi `wrangler.jsonc` (`not_found_handling: "single-page-application"`) otomatis memastikan semua rute (`/profil`, `/berita`, `/layanan-surat`, `/kontak`) tetap berjalan lancar saat halaman di-refresh di Cloudflare Workers & Pages.
