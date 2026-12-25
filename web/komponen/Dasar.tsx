import type { ReactNode } from 'react'
import { JENJANG, STATUS } from '../../skema/daftar.ts'
import type { Jenjang, Status } from '../../skema/daftar.ts'

export function TandaModul({ jenjang, status }: { jenjang: Jenjang[]; status: Status }) {
  return (
    <div className="tanda-baris">
      {jenjang.map((j) => <span className="tanda" key={j}>{JENJANG[j]}</span>)}
      <span className="tanda"><span className={status === 'terbit' ? 'titik penuh' : 'titik'} aria-hidden="true" />{STATUS[status]}</span>
    </div>
  )
}

export function Keadaan({ judul, children, tindakan }: { judul: string; children: ReactNode; tindakan?: { label: string; jalankan: () => void } }) {
  return (
    <div className="keadaan" role="status">
      <h2>{judul}</h2>
      <p>{children}</p>
      {tindakan && <button className="tombol" onClick={tindakan.jalankan}>{tindakan.label}</button>}
    </div>
  )
}

export function Memuat({ tampil }: { tampil: boolean }) {
  return (
    <div role="status">
      <span className="sr">Memuat modul</span>
      {tampil && [1, 2, 3].map((n) => <div className="kerangka" key={n} aria-hidden="true" />)}
    </div>
  )
}

export function Butir({ isi }: { isi: string[] }) {
  return <ul>{isi.map((t) => <li key={t}>{t}</li>)}</ul>
}
