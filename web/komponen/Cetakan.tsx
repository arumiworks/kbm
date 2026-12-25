import { useEffect, useState } from 'react'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import { buatPdf } from '../pdf/buat.ts'
import type { Identitas } from '../pdf/dokumen.ts'
import { Keadaan } from './Dasar.tsx'

const IDENTITAS = {
  sekolah: ['Nama sekolah', 'Contoh: MI Nurul Ilmi'],
  tahun: ['Tahun pelajaran', 'Contoh: 2026/2027'],
  semester: ['Semester', 'Contoh: 1'],
  guru: ['Nama guru', ''],
  nipGuru: ['NIP guru', 'Boleh dikosongkan'],
  kepala: ['Nama kepala sekolah', ''],
  nipKepala: ['NIP kepala sekolah', 'Boleh dikosongkan'],
  tempat: ['Tempat dan tanggal', 'Contoh: Demak, 4 Januari 2027'],
} as const satisfies Record<keyof Identitas, readonly [string, string]>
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

export function IsianIdentitas({ identitas, isi, tanpa = [] }: { identitas: Identitas; isi: (nama: keyof Identitas, nilai: string) => void; tanpa?: (keyof Identitas)[] }) {
  return (
    <details>
      <summary>Isi identitas sekolah dan guru</summary>
      <div className="identitas">
        {(Object.keys(IDENTITAS) as (keyof Identitas)[]).filter((k) => !tanpa.includes(k)).map((k) => (
          <label key={k}>{IDENTITAS[k][0]}<input value={identitas[k] ?? ''} placeholder={IDENTITAS[k][1]} maxLength={120} onChange={(e) => isi(k, e.target.value)} /></label>
        ))}
      </div>
      <p className="kecil">Isian ini hanya disimpan di perangkatmu.</p>
    </details>
  )
}

type Hasil = { alamat?: string; gagal?: boolean; menyusun: boolean }
/** Menyusun ulang PDF setiap susun berganti, setelah berhenti mengetik. */
export function usePdf(susun: (() => Promise<TDocumentDefinitions>) | undefined): Hasil {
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
  return hasil
}

export function HasilPdf({ pdf, nama, kertas, cobaLagi }: { pdf: Hasil; nama: string; kertas: KodeKertas; cobaLagi: () => void }) {
  if (pdf.gagal) return <Keadaan judul="PDF belum bisa dibuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>Periksa sambungan internet, lalu coba lagi.</Keadaan>
  const { lebar, tinggi } = KERTAS[kertas]
  return (
    <>
      <div className="pilihan">
        <a className="tombol utama" aria-disabled={!pdf.alamat} href={pdf.alamat} download={`${nama.replace(/[\\/:*?"<>|]/g, '')}.pdf`}>Unduh PDF</a>
        <a className="tombol" aria-disabled={!pdf.alamat} href={pdf.alamat} target="_blank" rel="noreferrer">Buka untuk dicetak</a>
      </div>
      <p className="kecil" role="status">{pdf.menyusun ? 'Menyusun PDF' : `PDF siap, kertas ${KERTAS[kertas].nama} ${lebar} x ${tinggi} mm.`}</p>
      {pdf.alamat && (navigator.pdfViewerEnabled
        ? <iframe className="lihat-pdf" src={`${pdf.alamat}#view=FitH`} title={`Pratinjau ${nama}`} />
        : <p>Browser ini tidak menampilkan PDF di dalam halaman. Unduh atau buka PDF untuk melihatnya.</p>)}
    </>
  )
}
