import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { JENJANG, MAPEL } from '../../skema/daftar.ts'
import { JENIS_UJIAN, STATUS_UJIAN, untukSoal } from '../../skema/ujian.ts'
import type { Ujian as Paket } from '../../skema/ujian.ts'
import { useApi } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Gambar } from '../komponen/Gambar.tsx'
import { Kunci, Tabel } from '../komponen/Isi.tsx'

type Data = { ujian: (Omit<Paket, 'soal' | 'rujukan'> & { jumlahSoal: number })[] }

export function DaftarUjian() {
  const { data, galat, lama, cobaLagi } = useApi<Data>('/ujian')
  useEffect(() => { document.title = 'Ujian | Pusat Modul' }, [])
  return (
    <>
      <h1>Paket soal ujian. <span className="dua">Lengkap dengan kunci dan pedoman skor.</span></h1>
      <div className="hasil">
        {galat ? <Keadaan judul="Paket ujian belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan> : !data ? <Memuat tampil={lama} /> : data.ujian.length === 0 ? (
          <Keadaan judul="Belum ada paket ujian">Minta agent membuat paket dari modul yang sudah ada.</Keadaan>
        ) : (
          <ul className="daftar">
            {data.ujian.map((u) => (
              <li key={u.id}>
                <Link className="baris" to={`/ujian/${u.id}`}>
                  <div><h2>{u.judul}</h2><div className="tanda-baris">{u.jenjang.map((j) => <span className="tanda" key={j}>{JENJANG[j]}</span>)}<span className="tanda">{JENIS_UJIAN[u.jenis]}</span><span className="tanda">{STATUS_UJIAN[u.status]}</span></div></div>
                  <p className="kecil angka">{MAPEL[u.mapel]}, kelas {u.kelas}<br />{u.jumlahSoal} soal, {u.menit} menit</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

type Kumpulan = { rujukan?: Paket['rujukan'][number]; mulai: number; soal: Paket['soal'] }
/** Soal yang memakai rujukan yang sama menjadi satu kumpulan. */
function potong(u: Paket): Kumpulan[] {
  const hasil: Kumpulan[] = []
  u.soal.forEach((s, i) => {
    const rujukan = u.rujukan.find((r) => r.dari <= i + 1 && i + 1 <= r.sampai)
    if (!hasil.length || hasil.at(-1)!.rujukan !== rujukan) hasil.push({ rujukan, mulai: i + 1, soal: [] })
    hasil.at(-1)!.soal.push(s)
  })
  return hasil
}

export function Ujian() {
  const { id = '' } = useParams()
  const { data: u, galat, lama, cobaLagi } = useApi<Paket>(`/ujian/${encodeURIComponent(id)}`)
  useEffect(() => { document.title = u ? `${u.judul} | Pusat Modul` : 'Ujian | Pusat Modul' }, [u])
  if (galat?.status === 404) return <><h1>Paket ujian tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/ujian">Buka daftar ujian</Link></p></>
  if (galat) return <Keadaan judul="Paket ujian belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!u) return <Memuat tampil={lama} />
  const skor = u.soal.reduce((n, s) => n + s.skor, 0)
  return (
    <>
      <p className="kecil" style={{ marginBottom: 16 }}><Link to="/ujian">Ujian</Link>, {MAPEL[u.mapel]}, kelas {u.kelas}</p>
      <h1>{u.judul}. <span className="dua">{u.soal.length} soal, {u.menit} menit, skor {skor}.</span></h1>
      <div className="tanda-baris"><span className="tanda">{JENIS_UJIAN[u.jenis]}</span><span className="tanda">{STATUS_UJIAN[u.status]}</span></div>
      {u.modul.length > 0 && <p style={{ marginTop: 24 }}>Diambil dari {u.modul.map((m, i) => <span key={m}>{i > 0 && ', '}<Link to={`/modul/${m}`}>modul {m}</Link></span>)}.</p>}
      <div className="aksi"><Link className="tombol utama" to={`/ujian/${u.id}/cetak/soal`}>Cetak ujian</Link></div>
      {potong(u).map(({ rujukan: r, mulai, soal }) => (
        <section className="kumpulan" key={mulai} aria-label={r ? untukSoal(r) : undefined}>
          {r && (
            <div className="rujukan">
              <p className="kecil">{untukSoal(r)}</p>
              <h2>{r.judul}</h2>
              {r.isi && <p className="bebas">{r.isi}</p>}
              {r.tabel && <Tabel judul={r.judul} t={r.tabel} />}
              {r.gambar && <Gambar g={r.gambar} />}
            </div>
          )}
          <ol className="soal ujian" start={mulai}>
            {soal.map((s) => (
              <li key={s.pertanyaan}>
                <p>{s.pertanyaan} <span className="kecil">(skor {s.skor})</span></p>
                {s.bentuk === 'pilihan-ganda' && <ul className="opsi">{Object.entries(s.pilihan).map(([k, v]) => <li key={k}>{k}. {v}</li>)}</ul>}
                <Kunci>{s.bentuk === 'pilihan-ganda' ? `${s.kunci}. ${s.pilihan[s.kunci]}` : s.kunci}</Kunci>
                {s.bentuk === 'uraian' && <ul className="kecil">{s.pedomanSkor.map((p) => <li key={p}>{p}</li>)}</ul>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  )
}
