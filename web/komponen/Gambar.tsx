import { useState } from 'react'
import type { IsiModul } from '../../skema/modul.ts'

type G = IsiModul['gambar'][number]

/** Animasi baru bergerak setelah ditekan, dan bisa dihentikan. PDF selalu memakai gambar diam. */
export function Gambar({ g }: { g: G }) {
  const [putar, setPutar] = useState(false)
  return (
    <figure>
      <img src={`/bahan/${putar && g.gerak ? g.gerak : g.berkas}`} alt={g.alt} loading="lazy" />
      {g.gerak && <button className="tombol kecil-tombol" onClick={() => setPutar(!putar)}>{putar ? 'Hentikan animasi' : 'Putar animasi'}</button>}
      <figcaption className="kecil">{g.sumber}, {g.lisensi}</figcaption>
    </figure>
  )
}
