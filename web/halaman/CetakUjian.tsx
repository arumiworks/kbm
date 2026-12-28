import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import { CETAK_UJIAN, STATUS_UJIAN, TEMPAT_JAWAB } from '../../skema/ujian.ts'
import type { KodeCetakUjian, TempatJawab, Ujian } from '../../skema/ujian.ts'
import { useApi } from '../data.ts'
import { HasilPdf, IsianIdentitas, useIdentitas, usePdf } from '../komponen/Cetakan.tsx'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Pilih } from '../komponen/Pilih.tsx'
import { siapkanGambar } from '../pdf/buat.ts'
import { susunUjianPdf } from '../pdf/ujian.ts'

export function CetakUjian() {
  const { id = '', jenis = '' } = useParams()
  const pindah = useNavigate()
  const { data: u, galat, lama, cobaLagi } = useApi<Ujian>(`/ujian/${encodeURIComponent(id)}`)
  const [kertas, setKertas] = useState<KodeKertas>('a4')
  const [jawab, setJawab] = useState<TempatJawab>('lembar')
  const [identitas, isiIdentitas] = useIdentitas()
  const [ulang, setUlang] = useState(0)
  const kode = jenis as KodeCetakUjian
  const f = Object.hasOwn(CETAK_UJIAN, jenis) ? CETAK_UJIAN[kode] : undefined
  const nama = u && f ? `${f.nama} ${u.judul} kelas ${u.kelas}` : ''
  useEffect(() => { document.title = `${nama || 'Cetak ujian'} | Pusat Modul` }, [nama])
  const gambar = useMemo(() => (u ? siapkanGambar({ gambar: u.rujukan.flatMap((r) => r.gambar ?? []) }) : undefined), [u, ulang])
  const pdf = usePdf(useMemo(() => (u && f && gambar ? async () => susunUjianPdf(u, kode, jawab, identitas, kertas, await gambar) : undefined), [u, f, kode, jawab, identitas, kertas, gambar]))

  if (!f || galat?.status === 404)
    return <><h1>Dokumen tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/ujian">Buka daftar ujian</Link></p></>
  if (galat) return <Keadaan judul="Paket ujian belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!u) return <Memuat tampil={lama} />
  return (
    <div className="alat-cetak">
      <p className="kecil"><Link to={`/ujian/${u.id}`}>Kembali ke paket ujian</Link></p>
      <h1>{f.nama}. <span className="dua">{u.judul}.</span></h1>
      <p>{f.keterangan}{u.status !== 'siap' && ` ${STATUS_UJIAN[u.status]}, jadi periksa soalnya sebelum dibagikan.`}</p>
      <div className="pilihan">
        <Pilih judul="Dokumen" nama="dokumen" nilai={kode} isi={CETAK_UJIAN} ubah={(k) => pindah(`/ujian/${u.id}/cetak/${k}`, { replace: true })} />
        {jenis === 'soal' && <Pilih judul="Tempat menjawab" nama="jawab" nilai={jawab} isi={TEMPAT_JAWAB} ubah={setJawab} />}
        <Pilih judul="Kertas" nama="kertas" nilai={kertas} isi={KERTAS} ubah={setKertas} />
      </div>
      <IsianIdentitas identitas={identitas} isi={isiIdentitas} tanpa={['semester', 'nipGuru', 'kepala', 'nipKepala', 'tempat', 'peran']} kelas={u.kelas} />
      <HasilPdf pdf={pdf} nama={nama} kertas={kertas} cobaLagi={() => setUlang((n) => n + 1)} />
    </div>
  )
}
