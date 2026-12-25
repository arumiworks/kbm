import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FORMAT, KERTAS } from '../../skema/format.ts'
import type { KodeFormat, KodeKertas } from '../../skema/format.ts'
import { useApi } from '../data.ts'
import type { ModulLengkap } from '../data.ts'
import { HasilPdf, IsianIdentitas, useIdentitas, usePdf } from '../komponen/Cetakan.tsx'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Pilih } from '../komponen/Pilih.tsx'
import { siapkanGambar } from '../pdf/buat.ts'
import { jumlahBerlaku, terapkan } from '../../skema/sesuaikan.ts'
import { useUbahan } from '../ubahan.ts'
import { susunPdf } from '../pdf/dokumen.ts'

const SUMBER = { milikku: { nama: 'Perubahanku' }, asli: { nama: 'Asli' } } as const

export function Cetak() {
  const { id = '', versi = '', format = '' } = useParams()
  const pindah = useNavigate()
  const { data: asli, galat, lama, cobaLagi } = useApi<ModulLengkap>(`/modul/${encodeURIComponent(id)}/versi/${encodeURIComponent(versi)}`)
  const [kertas, setKertas] = useState<KodeKertas>('a4')
  const [identitas, isiIdentitas] = useIdentitas()
  const { ubahan } = useUbahan(id, asli?.versi)
  const [sumber, setSumber] = useState<keyof typeof SUMBER>('milikku')
  const berubah = asli ? jumlahBerlaku(asli.isi, ubahan) : 0
  const disesuaikan = berubah > 0 && sumber === 'milikku'
  const m = useMemo(() => asli && { ...asli, disesuaikan, isi: disesuaikan ? terapkan(asli.isi, ubahan) : asli.isi }, [asli, disesuaikan, ubahan])
  const kode = format as KodeFormat
  const f = Object.hasOwn(FORMAT, format) ? FORMAT[kode] : undefined

  const nama = m && f ? `${f.nama} ${m.isi.judul} kelas ${m.isi.kelas}` : ''
  useEffect(() => { document.title = nama || 'Cetak | Pusat Modul' }, [nama])
  const [ulang, setUlang] = useState(0)
  const gambar = useMemo(() => (asli ? siapkanGambar(asli.isi) : undefined), [asli, ulang])
  const pdf = usePdf(useMemo(() => (m && f && gambar ? async () => susunPdf(m, kode, identitas, kertas, await gambar) : undefined), [m, f, kode, identitas, kertas, gambar]))

  if (!f || galat?.status === 404 || galat?.status === 400)
    return <><h1>Dokumen tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/">Buka katalog modul</Link></p></>
  if (galat) return <Keadaan judul="Dokumen belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!m) return <Memuat tampil={lama} />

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
      <IsianIdentitas identitas={identitas} isi={isiIdentitas} kelas={m.isi.kelas} />
      <HasilPdf pdf={pdf} nama={nama} kertas={kertas} cobaLagi={() => setUlang((n) => n + 1)} />
    </div>
  )
}
