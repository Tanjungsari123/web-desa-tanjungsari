import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Beranda from './pages/Beranda';
import Profil from './pages/Profil';
import Berita from './pages/Berita';
import LayananSurat from './pages/LayananSurat';
import Kontak from './pages/Kontak';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Beranda />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/layanan-surat" element={<LayananSurat />} />
          <Route path="/kontak" element={<Kontak />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
