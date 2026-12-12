import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Beranda from './pages/Beranda';

const Profil = lazy(() => import('./pages/Profil'));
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

function MemuatHalaman() {
  return (
    <div
      role="status"
      className="mx-auto max-w-6xl px-4 py-16 text-center text-base text-content-muted sm:px-6 lg:px-8"
    >
      Memuat halaman...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<MemuatHalaman />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Beranda />} />
            <Route path="/profil" element={<Profil />} />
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
      </Suspense>
    </BrowserRouter>
  );
}
