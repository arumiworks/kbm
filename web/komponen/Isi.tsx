import type { ReactNode } from 'react'
import { LEVEL } from '../../skema/daftar.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { gambarUntuk } from '../../skema/susun.ts'
import { Gambar } from './Gambar.tsx'

export function IsiBahan({ b, isi, teks }: { b: IsiModul['bahanAjar'][number]; isi: IsiModul; teks: ReactNode }) {
  return (
    <>
      {teks}
      {b.panel && (
        <ol className="komik">
          {b.panel.map((p, i) => (
            <li key={i}>
              {gambarUntuk(isi, b.judul, i + 1).map((g) => <Gambar key={g.berkas} g={g} />)}
              <p className="adegan">{p.adegan}</p>
              {p.dialog.map((d, n) => <p className="kata" key={n}><b>{d.siapa}</b> {d.kata}</p>)}
            </li>
          ))}
        </ol>
      )}
      {b.tabel && (
        <div className="gulir" tabIndex={0} role="region" aria-label={`Tabel ${b.judul}`}>
          <table className="sempit">
            <thead><tr>{b.tabel.kepala.map((k) => <th scope="col" key={k}>{k}</th>)}</tr></thead>
            <tbody>{b.tabel.baris.map((r, i) => <tr key={i}>{r.map((s, n) => <td key={n}>{s}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {gambarUntuk(isi, b.judul).map((g) => <Gambar key={g.berkas} g={g} />)}
    </>
  )
}

export function Kunci({ children }: { children: string }) {
  return <p className="kunci"><b>Kunci:</b> {children}</p>
}

export function DaftarSoal({ soal, kunci }: { soal: IsiModul['evaluasi']['soal']; kunci: boolean }) {
  return (
    <ol className="soal">
      {soal.map((s) => (
        <li key={s.pertanyaan}>
          {s.pertanyaan}
          {(s.level || s.skor) && <span className="kecil"> ({[s.level && LEVEL[s.level], s.skor && `skor ${s.skor}`].filter(Boolean).join(', ')})</span>}
          {kunci && <Kunci>{s.kunci}</Kunci>}
        </li>
      ))}
    </ol>
  )
}
