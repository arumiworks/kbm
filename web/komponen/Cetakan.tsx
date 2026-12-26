import { useEffect, useState } from 'react'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import { PERAN } from '../../skema/pengajar.ts'
import { buatPdf } from '../pdf/buat.ts'
import type { Identitas } from '../pdf/dokumen.ts'
import { Keadaan } from './Dasar.tsx'

type Isian = Exclude<keyof Identitas, 'peran'>
const IDENTITAS = {
  sekolah: ['Nama sekolah', 'Contoh: MI Nurul Ilmi'],
  tahun: ['Tahun pelajaran', 'Contoh: 2026/2027'],
  semester: ['Semester', 'Contoh: 1'],
  guru: ['Nama guru', ''],
  nipGuru: ['NIP guru', 'Boleh dikosongkan'],
  kepala: ['Nama kepala sekolah', ''],
  nipKepala: ['NIP kepala sekolah', 'Boleh dikosongkan'],
  tempat: ['Tempat dan tanggal', 'Contoh: Demak, 4 Januari 2027'],
} as const satisfies Record<Isian, readonly [string, string]>
const SIMPANAN = 'cetak-identitas'

const bacaSimpanan = (): Identitas => {
  try {
    return JSON.parse(localStorage.getItem(SIMPANAN) ?? '{}')
  } catch {
    return {}
  }
}

/** Identitas sekolah dan guru, dipakai semua dokumen dan hanya disimpan di perangkat. */
export function useIdentitas() {
  const [identitas, setIdentitas] = useState(bacaSimpanan)
  const isi = (nama: keyof Identitas, nilai: string) => {
    const baru = { ...identitas, [nama]: nilai }
    setIdentitas(baru)
    try { localStorage.setItem(SIMPANAN, JSON.stringify(baru)) } catch { /* penyimpanan dimatikan, isian tetap dipakai */ }
  }
  return [identitas, isi] as const
}

export function IsianIdentitas({ identitas, isi, tanpa = [], kelas }: { identitas: Identitas; isi: (nama: keyof Identitas, nilai: string) => void; tanpa?: (keyof Identitas)[]; kelas: number }) {
  return (
    <details>
      <summary>Isi identitas sekolah dan guru</summary>
      <div className="identitas">
        {(Object.keys(IDENTITAS) as Isian[]).filter((k) => !tanpa.includes(k)).map((k) => (
          <label key={k}>{IDENTITAS[k][0]}<input value={identitas[k] ?? ''} placeholder={IDENTITAS[k][1]} maxLength={120} onChange={(e) => isi(k, e.target.value)} /></label>
        ))}
        {kelas <= 6 && !tanpa.includes('peran') && <label>Peran di tanda tangan<select value={identitas.peran ?? ''} onChange={(e) => isi('peran', e.target.value)}>{Object.entries(PERAN).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>}
      </div>
      <p className="kecil">Isian ini hanya disimpan di perangkatmu.</p>
    </details>
  )
}

type Susun = () => Promise<TDocumentDefinitions>
type Hasil = { alamat?: string; gagal?: boolean; menyusun: boolean; susun?: Susun }
/** Menyusun ulang PDF setiap susun berganti, setelah berhenti mengetik. */
export function usePdf(susun: Susun | undefined): Hasil {
  const [hasil, setHasil] = useState<Hasil>({ menyusun: true })
  useEffect(() => {
    if (!susun) return
    let batal = false
    setHasil((h) => ({ ...h, gagal: false, menyusun: true }))
    const tunda = setTimeout(async () => {
      try {
        const data = await buatPdf(await susun())
        if (!batal) setHasil({ alamat: URL.createObjectURL(data), menyusun: false })
      } catch (e) {
        console.error(e)
        if (!batal) setHasil({ gagal: true, menyusun: false })
      }
    }, 400)
    return () => { batal = true; clearTimeout(tunda) }
  }, [susun])
  useEffect(() => () => { if (hasil.alamat) URL.revokeObjectURL(hasil.alamat) }, [hasil.alamat])
  return { ...hasil, susun }
}

/** Alat pembuat Word baru diunduh saat tombolnya ditekan. Isinya disusun dari dokumen yang sama dengan PDF. */
function UnduhWord({ susun, nama }: { susun?: Susun; nama: string }) {
  const [keadaan, setKeadaan] = useState<'siap' | 'menyusun' | 'gagal'>('siap')
  const unduh = async () => {
    if (!susun || keadaan === 'menyusun') return
    setKeadaan('menyusun')
    try {
      const { buatWord } = await import('../pdf/word.ts')
      const alamat = URL.createObjectURL(await buatWord(await susun()))
      const a = Object.assign(document.createElement('a'), { href: alamat, download: `${nama}.docx` })
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(alamat), 60_000)
      setKeadaan('siap')
    } catch (e) {
      console.error(e)
      setKeadaan('gagal')
    }
  }
  return (
    <>
      <button className="tombol" aria-disabled={!susun} onClick={unduh}>{keadaan === 'menyusun' ? 'Menyusun Word' : 'Unduh Word'}</button>
      {keadaan === 'gagal' && <p role="alert" className="salah">Berkas Word belum bisa dibuat. Periksa sambungan internet, lalu coba lagi.</p>}
    </>
  )
}

export function HasilPdf({ pdf, nama, kertas, cobaLagi }: { pdf: Hasil; nama: string; kertas: KodeKertas; cobaLagi: () => void }) {
  if (pdf.gagal) return <Keadaan judul="PDF belum bisa dibuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>Periksa sambungan internet, lalu coba lagi.</Keadaan>
  const { lebar, tinggi } = KERTAS[kertas]
  const berkas = nama.replace(/[\\/:*?"<>|]/g, '')
  return (
    <>
      <div className="pilihan">
        <a className="tombol utama" aria-disabled={!pdf.alamat} href={pdf.alamat} download={`${berkas}.pdf`}>Unduh PDF</a>
        <a className="tombol" aria-disabled={!pdf.alamat} href={pdf.alamat} target="_blank" rel="noreferrer">Buka untuk dicetak</a>
        <UnduhWord susun={pdf.susun} nama={berkas} />
      </div>
      <p>Berkas Word bisa kamu ubah sebelum dicetak. Pembagian halamannya bisa sedikit berbeda dari PDF.</p>
      <p className="kecil" role="status">{pdf.menyusun ? 'Menyusun PDF' : `PDF siap, kertas ${KERTAS[kertas].nama} ${lebar} x ${tinggi} mm.`}</p>
      {pdf.alamat && (navigator.pdfViewerEnabled
        ? <iframe className="lihat-pdf" src={`${pdf.alamat}#view=FitH`} title={`Pratinjau ${nama}`} />
        : <p>Browser ini tidak menampilkan PDF di dalam halaman. Unduh atau buka PDF untuk melihatnya.</p>)}
    </>
  )
}
