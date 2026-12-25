import { useState } from 'react'
import type { IsiModul } from '../../skema/modul.ts'

type G = IsiModul['gambar'][number]

/** Animasi baru bergerak setelah ditekan, dan bisa dihentikan. Cetakan selalu memakai gambar diam. */
export function Gambar({ g, cetak = false }: { g: G; cetak?: boolean }) {
  const [putar, setPutar] = useState(false)
  return (
    <figure>
      <img src={`/bahan/${putar && g.gerak ? g.gerak : g.berkas}`} alt={g.alt} loading={cetak ? 'eager' : 'lazy'} />
      {g.gerak && !cetak && <button className="tombol kecil-tombol" onClick={() => setPutar(!putar)}>{putar ? 'Hentikan animasi' : 'Putar animasi'}</button>}
      <figcaption className="kecil">{g.sumber}, {g.lisensi}</figcaption>
    </figure>
  )
}

export const gambarUntuk = (isi: IsiModul, bahan?: string, panel?: number) =>
  isi.gambar.filter((g) => g.untuk?.bahan === bahan && g.untuk?.panel === panel)
