# Checklist Serah Terima & Panduan Domain `.desa.id`

Dokumen ini menjadi daftar periksa resmi saat menyerahkan pengelolaan **Website Resmi Desa Tanjungsari** dari tim KKN kepada Pemerintah Desa Tanjungsari.

> Repositori ini bersifat **Public**. Jangan menuliskan kata sandi, kunci rahasia (`service_role`), atau data pribadi sensitif di file ini. Isi nama dan kontak asli secara langsung pada lembar cetak (`docs/panduan-cetak-admin.html`) saat serah terima berlangsung.

## Identitas Serah Terima

| Keterangan | Isian |
|---|---|
| Nama Website | Website Resmi Desa Tanjungsari |
| Alamat Website Sementara | `https://web-desa-tanjungsari.123kkntanjungsari.workers.dev/` |
| Alamat Domain Resmi (Target) | `[namadesa].desa.id` (contoh: `tanjungsari-sukaresik.desa.id`) |
| Tanggal Serah Terima | `[Tanggal Serah Terima]` |
| Penanggung Jawab Desa (PIC) | `[Nama Perangkat Desa]` - `[Jabatan]` |
| Email Resmi Pengelola Desa | `[Email Resmi Desa]` |
| Kontak Teknis Tim KKN | `[Nama / Kontak Teknis Tim KKN]` |

---

## A. Pengalihan Akun & Keamanan

- [ ] **Email resmi desa** disiapkan khusus untuk mengelola seluruh layanan website (bukan email pribadi mahasiswa).
- [ ] **Akun GitHub** (repositori `web-desa-tanjungsari`) sudah dipindahkan atau mengundang akun resmi desa sebagai pemilik/admin.
- [ ] **Akun Supabase** (database & penyimpanan foto) sudah dialihkan ke `[Email Resmi Desa]`.
- [ ] **Akun Cloudflare** (hosting & DNS) sudah dialihkan ke `[Email Resmi Desa]`.
- [ ] **Autentikasi Dua Faktor (2FA)** sudah diaktifkan pada akun email desa, GitHub, Supabase, dan Cloudflare.
- [ ] **Akun Admin Panel (`/admin`)**: akun perangkat desa sudah dibuat di Supabase Authentication dan didaftarkan di tabel `public.admins`; akun sementara tim KKN dicabut atau diserahterimakan penuh.
- [ ] **Pendaftaran publik Supabase Auth** dipastikan tetap **nonaktif** (*Disable signups*).
- [ ] **Pemeriksaan keamanan repositori**: file `.env` dan kunci `service_role` dipastikan tidak ada di repositori GitHub maupun di kode frontend.
- [ ] Kata sandi awal dan kode pemulihan 2FA disimpan aman oleh penanggung jawab resmi desa (di luar repositori).

---

## B. Aktivasi & Uji Otomasi GitHub Actions

Karena repositori bersifat **Public**, kedua workflow GitHub Actions hanya menggunakan kunci publik (`SUPABASE_ANON_KEY`) tanpa `service_role` maupun password database.

### 1. Mengisi GitHub Repository Secrets
- [ ] Buka repositori GitHub -> **Settings** -> **Secrets and variables** -> **Actions**.
- [ ] Klik **New repository secret**, lalu tambahkan dua nilai berikut (salin dari file `.env` lokal atau dashboard Supabase bagian *Settings -> API*):
  1. Name: `SUPABASE_URL` (contoh format: `https://xxxxxxxx.supabase.co`)
  2. Name: `SUPABASE_ANON_KEY` (hanya kunci publik **anon / publishable**, **bukan** `service_role` / `sb_secret_`)

### 2. Menguji Kedua Workflow Secara Manual
- [ ] Buka tab **Actions** di GitHub.
- [ ] Pilih **Keep-Alive Supabase Desa Tanjungsari** -> klik **Run workflow** -> tunggu hingga muncul centang hijau.
- [ ] Pilih **Backup Mingguan Data Publik Supabase** -> klik **Run workflow** -> tunggu hingga muncul centang hijau.
- [ ] Buka hasil run Backup -> gulir ke bagian **Artifacts** -> pastikan file `backup-desa-tanjungsari-YYYY-MM-DD.zip` berhasil diunduh dan berisi 10 file `.json` tabel publik serta `metadata.json`.
- [ ] Penanggung jawab desa memahami cara mengklik **Enable workflow** apabila jadwal otomatis sempat dijeda oleh GitHub setelah 60 hari tanpa pembaruan kode.

---

## C. Pembersihan Data Contoh & Kesiapan Rilis Resmi

- [ ] **Hapus data uji pager** (jika masih terpasang di Supabase): buka **SQL Editor** Supabase, lalu jalankan 3 perintah `DELETE ... WHERE id BETWEEN 101 AND 120;` yang tersedia di bagian bawah file `supabase/seed_uji_pager.sql`.
- [ ] Seluruh teks placeholder bertanda `[...]` pada `info_desa`, `profil_desa`, `perangkat_desa`, `lembaga_desa`, `layanan_surat`, `statistik_desa`, `umkm`, dan `wisata_desa` sudah diganti data resmi desa.
- [ ] **Logo resmi desa** dan **Foto Struktur Cetak** sudah terpasang rapi.
- [ ] Sakelar **Tampilkan Pita Mode Data Contoh** pada `/admin` -> **Surat & Kontak** -> tab **Informasi Kantor Desa** sudah **dimatikan**.
- [ ] Uji akses seluruh menu utama (`/`, `/profil`, `/perangkat-desa`, `/lembaga`, `/peta-desa`, `/statistik`, `/umkm`, `/wisata`, `/berita`, `/layanan-surat`, `/kontak`) di HP dan komputer.
- [ ] Uji praktik perangkat desa: login ke `/admin`, membuat berita draf, menerbitkan, mengedit, dan menghapus berita uji coba.
- [ ] Uji ulang keamanan RLS dari lokal bila ada perubahan skema (`npm run test:rls` seluruhnya LULUS).

---

## D. Panduan Pengajuan & Penyambungan Domain Resmi `.desa.id`

Domain `.desa.id` **tidak bisa dibeli atau didaftarkan di Cloudflare**, karena merupakan domain resmi pemerintahan di bawah PANDI dan Kemenkomdigi. Namun **penyambungan domain `.desa.id` ke website di Cloudflare bersifat 100% gratis** (termasuk SSL/HTTPS otomatis).

### Tahap 1: Pendaftaran Domain `.desa.id` oleh Pemerintah Desa
- [ ] Berkoordinasi dengan **Diskominfo Kabupaten Tasikmalaya** atau mendaftar melalui portal resmi `https://domain.go.id`.
- [ ] Pendaftaran dilakukan **atas nama Pemerintah Desa / perangkat desa resmi** (Sekdes, Kasi, atau Kaur), bukan atas nama mahasiswa KKN.
- [ ] Siapkan dokumen persyaratan (PDF/JPG):
  - [ ] KTP Kepala Desa dan perangkat desa penanggung jawab
  - [ ] SK Pengangkatan Kepala Desa yang masih berlaku
  - [ ] SK Pengangkatan Perangkat Desa yang diberi kuasa
  - [ ] Surat Permohonan Nama Domain `.desa.id`
  - [ ] Surat Kuasa bermaterai dari Kepala Desa kepada perangkat desa penanggung jawab
  - [ ] Perda pembentukan desa (bila diminta oleh verifikator)
- [ ] Pilih nama domain yang tersedia. Jika `tanjungsari.desa.id` sudah dipakai desa lain di Indonesia, gunakan pembeda wilayah seperti `tanjungsari-sukaresik.desa.id` atau `tanjungsari-tasikmalaya.desa.id`.
- [ ] Catat biaya resmi: **tahun pertama umumnya gratis** (program pemerintah); tahun ke-2 dan seterusnya dikenakan biaya perpanjangan tahunan resmi (sekitar Rp55.000/tahun sesuai kebijakan PANDI/Kemenkomdigi).

### Tahap 2: Menyambungkan `.desa.id` ke Cloudflare (Gratis)
- [ ] Masuk ke dashboard **Cloudflare** (`https://dash.cloudflare.com`) -> klik **Add a domain** -> ketik nama domain `.desa.id` -> pilih paket **Free**.
- [ ] Catat **2 alamat Nameserver** yang diberikan Cloudflare.
- [ ] Masukkan kedua Nameserver tersebut pada pengaturan domain di portal `domain.go.id` (atau serahkan ke Diskominfo Kabupaten Tasikmalaya untuk diarahkan).
- [ ] Tunggu propagasi DNS hingga status domain di Cloudflare berubah menjadi **Active** (biasanya beberapa jam hingga maksimal 24 jam).
- [ ] Buka project Worker **`web-desa-tanjungsari`** -> **Settings** -> **Domains & Routes** -> **Add** -> **Custom Domain**, lalu masukkan nama domain `.desa.id` tersebut.
- [ ] Pastikan website terbuka dengan ikon gembok aman (`https://...desa.id`) dan semua menu berjalan normal saat di-refresh.

---

## E. Berita Acara Singkat Serah Terima

Pada hari ini, `[Tanggal Serah Terima]`, seluruh akses pengelolaan, panduan admin, dan dokumentasi teknis Website Resmi Desa Tanjungsari telah diserahkan kepada pihak Pemerintah Desa Tanjungsari untuk dikelola dan dipelihara lebih lanjut.

| Pihak Yang Menyerahkan (Tim KKN) | Pihak Yang Menerima (Pemerintah Desa) |
|---|---|
| Nama: `[Nama Perwakilan Tim KKN]` | Nama: `[Nama Perangkat Desa]` |
| Peran: `[Peran / Tim KKN]` | Jabatan: `[Jabatan]` |
| Tanda Tangan: ______________________ | Tanda Tangan: ______________________ |
