import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useParams } from 'react-router'
import './gaya.css'
import './cetak.css'
import './tampil.css'
import { Acuan } from './halaman/Acuan.tsx'
import { Cetak } from './halaman/Cetak.tsx'
import { Katalog } from './halaman/Katalog.tsx'
import { DaftarPeta, Peta } from './halaman/Peta.tsx'
import { Rencana } from './halaman/Rencana.tsx'
import { DaftarUjian, Ujian } from './halaman/Ujian.tsx'
import { CetakUjian } from './halaman/CetakUjian.tsx'
import { DaftarSpeaking, Speaking } from './halaman/Speaking.tsx'
import { Riset } from './halaman/Riset.tsx'
import { Modul } from './halaman/Modul.tsx'
import { Tampil } from './halaman/Tampil.tsx'

/** key membuat tab dan isi mulai lagi saat modul atau versinya berganti. */
function ModulBaru() {
  const { id, versi } = useParams()
  return <Modul key={`${id}@${versi}`} />
}

function TampilBaru() {
  const { id, versi } = useParams()
  return <Tampil key={`${id}@${versi}`} />
}

function Situs() {
  return (
    <>
      <header className="kepala">
        <div className="wadah">
          <Link className="logo" to="/">Pusat Modul</Link>
          <nav aria-label="Menu utama"><NavLink to="/" end>Katalog</NavLink><NavLink to="/peta">Peta</NavLink><NavLink to="/ujian">Ujian</NavLink><NavLink to="/speaking">Speaking</NavLink><NavLink to="/riset">Riset</NavLink></nav>
        </div>
      </header>
      <main className="wadah">
        <Routes>
          <Route path="/" element={<Katalog />} />
          <Route path="/acuan" element={<Acuan />} />
          <Route path="/peta" element={<DaftarPeta />} />
          <Route path="/peta/:id" element={<Peta />} />
          <Route path="/peta/:id/rencana/:jenis" element={<Rencana />} />
          <Route path="/ujian" element={<DaftarUjian />} />
          <Route path="/ujian/:id" element={<Ujian />} />
          <Route path="/ujian/:id/cetak/:jenis" element={<CetakUjian />} />
          <Route path="/speaking" element={<DaftarSpeaking />} />
          <Route path="/speaking/:id" element={<Speaking />} />
          <Route path="/riset" element={<Riset />} />
          <Route path="/modul/:id" element={<ModulBaru />} />
          <Route path="/modul/:id/versi/:versi" element={<ModulBaru />} />
          <Route path="/modul/:id/versi/:versi/cetak/:format" element={<Cetak />} />
          <Route path="*" element={<><h1>Halaman tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/">Buka katalog modul</Link></p></>} />
        </Routes>
      </main>
      <footer className="kaki"><div className="wadah kecil">Modul berlisensi terbuka. Lisensinya tertulis di setiap modul. <Link to="/acuan">Acuan kurikulum</Link></div></footer>
    </>
  )
}

createRoot(document.getElementById('akar')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/modul/:id/versi/:versi/tampil" element={<TampilBaru />} />
        <Route path="*" element={<Situs />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
