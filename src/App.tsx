import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';

const Beranda = lazy(() => import('./pages/Beranda'));
const Profil = lazy(() => import('./pages/Profil'));
const PerangkatDesa = lazy(() => import('./pages/PerangkatDesa'));
const Lembaga = lazy(() => import('./pages/Lembaga'));
const PetaDesa = lazy(() => import('./pages/PetaDesa'));
const Umkm = lazy(() => import('./pages/Umkm'));
const Wisata = lazy(() => import('./pages/Wisata'));
const Berita = lazy(() => import('./pages/Berita'));
const BeritaDetail = lazy(() => import('./pages/BeritaDetail'));
const Statistik = lazy(() => import('./pages/Statistik'));
const LayananSurat = lazy(() => import('./pages/LayananSurat'));
const Kontak = lazy(() => import('./pages/Kontak'));
const NotFound = lazy(() => import('./pages/NotFound'));
const HalamanAdmin = lazy(() => import('./pages/admin/HalamanAdmin'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div
                  role="status"
                  className="flex min-h-screen items-center justify-center bg-canvas px-4 text-sm font-semibold text-content-muted"
                >
                  Memuat panel pengelola desa...
                </div>
              }
            >
              <HalamanAdmin />
            </Suspense>
          }
        />

        <Route element={<Layout />}>
          <Route path="/" element={<Beranda />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/perangkat-desa" element={<PerangkatDesa />} />
          <Route path="/lembaga" element={<Lembaga />} />
          <Route path="/peta-desa" element={<PetaDesa />} />
          <Route path="/umkm" element={<Umkm />} />
          <Route path="/wisata" element={<Wisata />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/berita/:id" element={<BeritaDetail />} />
          <Route path="/statistik" element={<Statistik />} />
          <Route path="/layanan-surat" element={<LayananSurat />} />
          <Route path="/kontak" element={<Kontak />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
