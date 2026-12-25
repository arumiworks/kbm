import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FORMAT, KERTAS } from '../../skema/format.ts'
import type { KodeFormat, KodeKertas } from '../../skema/format.ts'
import { useApi } from '../data.ts'
import type { ModulLengkap } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Pilih } from '../komponen/Pilih.tsx'
import { buatPdf, siapkanGambar } from '../pdf/buat.ts'
import { jumlahBerlaku, terapkan } from '../../skema/sesuaikan.ts'
import { useUbahan } from '../ubahan.ts'
import { susunPdf } from '../pdf/dokumen.ts'
import type { Identitas } from '../pdf/dokumen.ts'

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

const SUMBER = { milikku: { nama: 'Perubahanku' }, asli: { nama: 'Asli' } } as const

export function Cetak() {
  const { id = '', versi = '', format = '' } = useParams()
  const pindah = useNavigate()
  const { data: asli, galat, lama, cobaLagi } = useApi<ModulLengkap>(`/modul/${encodeURIComponent(id)}/versi/${encodeURIComponent(versi)}`)
  const [kertas, setKertas] = useState<KodeKertas>('a4')
  const [identitas, setIdentitas] = useState(bacaSimpanan)
  const { ubahan } = useUbahan(id, asli?.versi)
  const [sumber, setSumber] = useState<keyof typeof SUMBER>('milikku')
  const berubah = asli ? jumlahBerlaku(asli.isi, ubahan) : 0
  const disesuaikan = berubah > 0 && sumber === 'milikku'
  const m = useMemo(() => asli && { ...asli, disesuaikan, isi: disesuaikan ? terapkan(asli.isi, ubahan) : asli.isi }, [asli, disesuaikan, ubahan])
  const kode = format as KodeFormat
  const f = Object.hasOwn(FORMAT, format) ? FORMAT[kode] : undefined

  const nama = m && f ? `${f.nama} ${m.isi.judul} kelas ${m.isi.kelas}` : ''
  useEffect(() => { document.title = nama || 'Cetak | Pusat Modul' }, [nama])
  const pdf = usePdf(m, f && kode, identitas, kertas)

  const isiIdentitas = (nama: keyof typeof IDENTITAS, nilai: string) => {
    const baru = { ...identitas, [nama]: nilai }
    setIdentitas(baru)
    try { localStorage.setItem(SIMPANAN, JSON.stringify(baru)) } catch { /* penyimpanan dimatikan, isian tetap dipakai */ }
  }

  if (!f || galat?.status === 404 || galat?.status === 400)
    return <><h1>Dokumen tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/">Buka katalog modul</Link></p></>
  if (galat) return <Keadaan judul="Dokumen belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!m) return <Memuat tampil={lama} />

  const { lebar, tinggi } = KERTAS[kertas]
  return (
    <div className="alat-cetak">
      <p className="kecil"><Link to={`/modul/${id}/versi/${versi}`}>Kembali ke modul</Link></p>
      <h1>Cetak {f.nama}. <span className="dua">{m.isi.judul}.</span></h1>
      <p>{f.keterangan}</p>
      <div className="pilihan">
        <Pilih judul="Format" nama="format" nilai={kode} isi={FORMAT} ubah={(k) => pindah(`/modul/${id}/versi/${versi}/cetak/${k}`, { replace: true })} />
        <Pilih judul="Kertas" nama="kertas" nilai={kertas} isi={KERTAS} ubah={setKertas} />
        {berubah > 0 && <Pilih judul="Isi" nama="isi" nilai={sumber} isi={SUMBER} ubah={setSumber} />}
      </div>
      <details>
        <summary>Isi identitas sekolah dan guru</summary>
        <div className="identitas">
          {Object.entries(IDENTITAS).map(([k, [label, contoh]]) => (
            <label key={k}>{label}<input value={identitas[k as keyof Identitas] ?? ''} placeholder={contoh} maxLength={120} onChange={(e) => isiIdentitas(k as keyof Identitas, e.target.value)} /></label>
          ))}
        </div>
        <p className="kecil">Isian ini hanya disimpan di perangkatmu.</p>
      </details>
      {pdf.gagal ? <Keadaan judul="PDF belum bisa dibuat" tindakan={{ label: 'Coba lagi', jalankan: pdf.cobaLagi }}>Periksa sambungan internet, lalu coba lagi.</Keadaan> : (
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
      )}
    </div>
  )
}

/** Menyusun ulang PDF setiap pilihan atau identitas berubah, setelah berhenti mengetik. */
function usePdf(m: (ModulLengkap & { disesuaikan: boolean }) | undefined, kode: KodeFormat | undefined, identitas: Identitas, kertas: KodeKertas) {
  const [hasil, setHasil] = useState<{ alamat?: string; gagal?: boolean; menyusun: boolean }>({ menyusun: true })
  const [ulang, setUlang] = useState(0)
  const gambar = useMemo(() => (m ? siapkanGambar(m.isi) : undefined), [m, ulang])
  useEffect(() => {
    if (!m || !kode || !gambar) return
    let batal = false
    setHasil((h) => ({ ...h, gagal: false, menyusun: true }))
    const tunda = setTimeout(async () => {
      try {
        const data = await buatPdf(susunPdf(m, kode, identitas, kertas, await gambar))
        if (!batal) setHasil({ alamat: URL.createObjectURL(data), menyusun: false })
      } catch (e) {
        console.error(e)
        if (!batal) setHasil({ gagal: true, menyusun: false })
      }
    }, 400)
    return () => { batal = true; clearTimeout(tunda) }
  }, [m, kode, identitas, kertas, gambar])
  useEffect(() => () => { if (hasil.alamat) URL.revokeObjectURL(hasil.alamat) }, [hasil.alamat])
  return { ...hasil, cobaLagi: () => setUlang((n) => n + 1) }
}
