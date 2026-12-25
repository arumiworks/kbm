import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { MAPEL, TEMA } from '../../skema/daftar.ts'
import { KEKUATAN } from '../../skema/riset.ts'
import type { Riset as Artikel } from '../../skema/riset.ts'
import { useApi } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'

type Data = { riset: (Artikel & { modul: { id: string; judul: string }[] })[] }

export function Riset() {
  const [saring, setSaring] = useSearchParams()
  const tema = saring.get('tema') ?? ''
  const { data, galat, lama, cobaLagi } = useApi<Data>(`/riset${tema ? `?tema=${encodeURIComponent(tema)}` : ''}`)
  useEffect(() => { document.title = 'Riset | Pusat Modul' }, [])
  return (
    <>
      <h1>Riset untuk kelas. <span className="dua">Artikel dua tahun terakhir dan cara memakainya.</span></h1>
      <form className="saring satu" onSubmit={(e) => e.preventDefault()}>
        <label>Tema
          <select value={tema} onChange={(e) => setSaring(e.target.value ? { tema: e.target.value } : {})}>
            <option value="">Semua tema</option>
            {Object.entries(TEMA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </form>
      <div className="hasil">
        {galat ? <Keadaan judul="Riset belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan> : !data ? <Memuat tampil={lama} /> : data.riset.length === 0 ? (
          <Keadaan judul="Belum ada artikel untuk tema ini" tindakan={{ label: 'Lihat semua tema', jalankan: () => setSaring({}) }}>Pilih tema lain, atau minta agent mencarikannya.</Keadaan>
        ) : (
          <>
            <p className="kecil" aria-live="polite">{data.riset.length} artikel</p>
            <ul className="daftar">
              {data.riset.map((r) => (
                <li key={r.id} className="artikel">
                  <h2><a href={r.doi ? `https://doi.org/${r.doi}` : r.alamat} target="_blank" rel="noreferrer">{r.judul}</a></h2>
                  <p className="kecil">{r.penulis.join(', ')}. {r.jurnal}. {r.terbit.slice(0, 4)}.</p>
                  <div className="tanda-baris">
                    <span className="tanda">{KEKUATAN[r.kekuatan]}</span>
                    {r.tema.map((t) => <span className="tanda" key={t}>{TEMA[t]}</span>)}
                    {r.mapel.map((t) => <span className="tanda" key={t}>{MAPEL[t]}</span>)}
                    {r.daerah && <span className="tanda">{r.daerah}</span>}
                  </div>
                  <dl>
                    <div><dt>Temuan</dt><dd>{r.temuan}</dd></div>
                    <div><dt>Di kelas</dt><dd>{r.pemakaian}</dd></div>
                    <div><dt>Penelitiannya</dt><dd>{r.metode}. {r.subjek}</dd></div>
                    <div><dt>Batasnya</dt><dd>{r.batasan}</dd></div>
                    {r.modul.length > 0 && <div><dt>Dipakai di</dt><dd>{r.modul.map((m, i) => <span key={m.id}>{i > 0 && ', '}<Link to={`/modul/${m.id}`}>{m.judul}</Link></span>)}</dd></div>}
                  </dl>
                  <p className="kecil">Dibaca dari {r.dicek.lewat}.</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  )
}
