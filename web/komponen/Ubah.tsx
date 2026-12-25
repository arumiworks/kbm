import { createContext, use, useId } from 'react'
import type { ReactNode } from 'react'
import type { IsiModul } from '../../skema/modul.ts'
import { PANJANG, bolehDiubah, nilaiAsli } from '../../skema/sesuaikan.ts'
import type { Ubahan } from '../../skema/sesuaikan.ts'

type Suntingan = { asli: IsiModul; ubahan: Ubahan; menyunting: boolean; ubah: (k: string, teks: string) => void }
export const Penyunting = createContext<Suntingan | null>(null)

/** Bagian terbuka: tampil biasa saat dibaca, menjadi kotak isian saat guru menyesuaikan modul. */
export function Ubah({ k, label, bantuan, angka, berjudul, children }: { k: string; label: string; bantuan?: string; angka?: boolean; /** Judul yang sama sudah tampil tepat di atasnya. */ berjudul?: boolean; children?: ReactNode }) {
  const s = use(Penyunting)
  const id = useId()
  if (!s || !bolehDiubah(s.asli, k)) return children
  const asli = nilaiAsli(s.asli, k), diubah = Object.hasOwn(s.ubahan, k), nilai = s.ubahan[k] ?? asli
  if (!s.menyunting) return <>{children}{diubah && children && !angka && <span className="tanda diubah">Diubah</span>}</>
  const atribut = { id, value: nilai, maxLength: PANJANG, 'aria-describedby': bantuan ? `${id}-b` : undefined, onChange: (e: { target: { value: string } }) => s.ubah(k, e.target.value) }
  return (
    <div className="ubah">
      <label className={berjudul ? 'sr' : undefined} htmlFor={id}>{label}</label>
      {angka
        ? <input {...atribut} inputMode="numeric" maxLength={3} />
        : <textarea {...atribut} rows={Math.min(14, Math.max(1, nilai.split('\n').reduce((n, b) => n + Math.ceil((b.length + 1) / 64), 0)))} />}
      {bantuan && <p className="kecil" id={`${id}-b`}>{bantuan}</p>}
      {diubah && !nilai.trim() && !/\.(dibantu|menantang)$/.test(k) && <p className="kecil">Kosong, jadi teks asli yang dipakai.</p>}
      {diubah && <button className="tombol kecil-tombol" onClick={() => s.ubah(k, asli)} aria-label={`Kembalikan ke asli: ${label}`}>Kembalikan ke asli</button>}
    </div>
  )
}

/** Menandai bagian yang sama di semua pendekatan. */
export function Tetap() {
  return use(Penyunting)?.menyunting ? <span className="tanda">Inti tetap</span> : null
}
