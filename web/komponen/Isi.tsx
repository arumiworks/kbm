import { BAHAN, IFP, LEVEL, MODE, PENDEKATAN } from '../../skema/daftar.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { Gambar, gambarUntuk } from './Gambar.tsx'

export type Strategi = NonNullable<IsiModul['strategi']>

/** Pasangan nama dan isi, dipakai halaman modul dan dokumen cetak. */
export function barisStrategi(s: Strategi): [string, string][] {
  const k = s.konteksLokal
  return [
    ['Pendekatan', s.pendekatan.map((p) => PENDEKATAN[p]).join(', ')],
    ['Perangkat murid', `${MODE[s.mode.pilihan]}. ${s.mode.alasan}`],
    ['Papan interaktif (IFP)', `${IFP[s.ifp.pilihan]}. ${s.ifp.alasan}${s.ifp.cadangan ? ` Kalau papannya tidak bisa dipakai: ${s.ifp.cadangan}` : ''}`],
    ...(k ? ([['Konteks lokal', `${k.budaya}, ${k.kabupaten ? `${k.kabupaten}, ` : ''}${k.provinsi}. ${k.kaitan}`], ['Untuk daerah lain', k.padanan]] as [string, string][]) : []),
    ...(s.ai ? ([['Bantuan AI', `${s.ai.alat}. ${s.ai.kegunaan} Batasnya: ${s.ai.batas} Tanpa AI: ${s.ai.tanpaAi}`]] as [string, string][]) : []),
  ]
}

export const namaBahan = (b: IsiModul['bahanAjar'][number]) => (b.judul.toLowerCase().startsWith(BAHAN[b.jenis].toLowerCase()) ? b.judul : `${BAHAN[b.jenis]}: ${b.judul}`)

export function IsiBahan({ b, isi, cetak }: { b: IsiModul['bahanAjar'][number]; isi: IsiModul; cetak?: boolean }) {
  return (
    <>
      <p className="bebas">{b.isi}</p>
      {b.panel && (
        <ol className="komik">
          {b.panel.map((p, i) => (
            <li key={i}>
              {gambarUntuk(isi, b.judul, i + 1).map((g) => <Gambar key={g.berkas} g={g} cetak={cetak} />)}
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
      {gambarUntuk(isi, b.judul).map((g) => <Gambar key={g.berkas} g={g} cetak={cetak} />)}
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
