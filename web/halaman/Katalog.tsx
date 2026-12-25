import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { JENJANG, MAPEL, MODE, PENDEKATAN } from '../../skema/daftar.ts'
import { PENGAJAR } from '../../skema/pengajar.ts'
import { useApi } from '../data.ts'
import type { DaftarModul } from '../data.ts'
import { Keadaan, Memuat, TandaModul } from '../komponen/Dasar.tsx'

export function Katalog() {
  const [saring, setSaring] = useSearchParams()
  const [kata, setKata] = useState(saring.get('cari') ?? '')
  const { data, galat, lama, cobaLagi } = useApi<DaftarModul>(`/modul?${saring}`)
  const halaman = Number(saring.get('halaman')) || 1

  const ubah = (nama: string, nilai: string) =>
    setSaring((s) => {
      const baru = new URLSearchParams(s)
      if (nilai) baru.set(nama, nilai)
      else baru.delete(nama)
      if (nama !== 'halaman') baru.delete('halaman')
      return baru
    }, { replace: nama === 'cari' })

  useEffect(() => { document.title = 'Katalog modul | Pusat Modul' }, [])
  useEffect(() => {
    if (kata.trim() === (saring.get('cari') ?? '')) return
    const t = setTimeout(() => ubah('cari', kata.trim()), 300)
    return () => clearTimeout(t)
  }, [kata])

  const pilih = (nama: string, label: string, semua: string, isi: [string, string][]) => (
    <label>
      {label}
      <select value={saring.get(nama) ?? ''} onChange={(e) => ubah(nama, e.target.value)}>
        <option value="">{semua}</option>
        {isi.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  )
  const bersihkan = () => { setKata(''); setSaring({}) }

  return (
    <>
      <h1>Modul ajar siap dipakai. <span className="dua">Dari persiapan sampai tindak lanjut.</span></h1>
      <form className="saring" role="search" onSubmit={(e) => e.preventDefault()}>
        <label>Cari modul atau daerah<input type="search" value={kata} placeholder="Contoh: pecahan atau Jepara" maxLength={80} onChange={(e) => setKata(e.target.value)} /></label>
        {pilih('pengajar', 'Diajarkan oleh', 'Semua guru', Object.entries(PENGAJAR))}
        {pilih('jenjang', 'Jenjang', 'Semua jenjang', Object.entries(JENJANG))}
        {pilih('kelas', 'Kelas', 'Semua kelas', Array.from({ length: 9 }, (_, i) => [String(i + 1), `Kelas ${i + 1}`]))}
        {pilih('mapel', 'Mata pelajaran', 'Semua mata pelajaran', Object.entries(MAPEL))}
        {pilih('pendekatan', 'Pendekatan', 'Semua pendekatan', Object.entries(PENDEKATAN))}
        {pilih('mode', 'Perangkat murid', 'Semua pilihan', Object.entries(MODE))}
      </form>
      <div className="hasil">
        {galat ? (
          <Keadaan judul="Katalog belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
        ) : !data ? (
          <Memuat tampil={lama} />
        ) : data.modul.length === 0 ? (
          <Keadaan judul="Belum ada modul yang cocok" tindakan={{ label: 'Hapus saringan', jalankan: bersihkan }}>Coba kata lain, atau pilih kelas dan mata pelajaran yang berbeda.</Keadaan>
        ) : (
          <>
            <p className="kecil" aria-live="polite">{data.jumlah} modul</p>
            <ul className="daftar">
              {data.modul.map((m) => (
                <li key={m.id}>
                  <Link className="baris" to={`/modul/${m.id}`}>
                    <div>
                      <h2>{m.judul}. <span className="dua">{m.ringkasan}</span></h2>
                      <TandaModul jenjang={m.jenjang} status={m.status} />
                    </div>
                    <p className="kecil angka">{MAPEL[m.mapel]}, kelas {m.kelas}<br />Versi {m.versi}{m.varian && <><br />{m.varian}</>}{m.daerah && <><br />{m.daerah}</>}</p>
                  </Link>
                </li>
              ))}
            </ul>
            {data.jumlah > data.perHalaman && (
              <div className="pindah">
                {halaman > 1 && <button className="tombol" onClick={() => ubah('halaman', String(halaman - 1))}>Sebelumnya</button>}
                <span className="kecil angka">Halaman {halaman} dari {Math.ceil(data.jumlah / data.perHalaman)}</span>
                {halaman * data.perHalaman < data.jumlah && <button className="tombol" onClick={() => ubah('halaman', String(halaman + 1))}>Berikutnya</button>}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
