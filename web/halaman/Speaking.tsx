import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { JENJANG } from '../../skema/daftar.ts'
import type { Speaking as Latihan } from '../../skema/speaking.ts'
import { bandingkan, kataBaku, kataTerpakai } from '../../skema/ucapan.ts'
import { STATUS_UJIAN } from '../../skema/ujian.ts'
import { useApi } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Rekam } from '../komponen/Rekam.tsx'

type Data = { speaking: (Pick<Latihan, 'id' | 'judul' | 'ringkasan' | 'jenjang' | 'kelas' | 'status'> & { jumlahBaca: number; jumlahJawab: number })[] }
type Hasil = { teks: string; lama: number }

export function DaftarSpeaking() {
  const { data, galat, lama, cobaLagi } = useApi<Data>('/speaking')
  useEffect(() => { document.title = 'Speaking | Pusat Modul' }, [])
  return (
    <>
      <h1>Latihan speaking. <span className="dua">Rekam suaramu, lalu lihat kata yang terdengar.</span></h1>
      <div className="hasil">
        {galat ? <Keadaan judul="Latihan belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan> : !data ? <Memuat tampil={lama} /> : data.speaking.length === 0 ? (
          <Keadaan judul="Belum ada latihan">Minta agent membuat latihan speaking.</Keadaan>
        ) : (
          <ul className="daftar">
            {data.speaking.map((s) => (
              <li key={s.id}>
                <Link className="baris" to={`/speaking/${s.id}`}>
                  <div><h2>{s.judul}</h2><p>{s.ringkasan}</p><div className="tanda-baris">{s.jenjang.map((j) => <span className="tanda" key={j}>{JENJANG[j]}</span>)}<span className="tanda">{STATUS_UJIAN[s.status]}</span></div></div>
                  <p className="kecil angka">Kelas {s.kelas}<br />{s.jumlahBaca} kalimat, {s.jumlahJawab} pertanyaan</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

const kecepatan = (h: Hasil) => Math.round(kataBaku(h.teks).length / (h.lama / 60))

function HasilBaca({ kalimat, nama, hasil }: { kalimat: string; nama: string[]; hasil: Hasil }) {
  const b = bandingkan(kalimat, hasil.teks, nama)
  const hilang = b.kata.filter((k) => k.keadaan === 'tidak').map((k) => k.teks.replace(/[.,!?]+$/, ''))
  return (
    <div role="status">
      <p className="dibaca" lang="en">{b.kata.map((k, i) => <span key={i}><span className={k.keadaan}>{k.teks}</span> </span>)}</p>
      <p><strong>{b.terdengar} dari {b.jumlah} kata terdengar.</strong> {hilang.length ? <>Coba ulangi: <span lang="en">{hilang.join(', ')}</span>.</> : 'Semua kata terdengar jelas.'}</p>
      <p className="kecil">Yang ditulis AI: <span lang="en">{hasil.teks}</span></p>
    </div>
  )
}

function HasilJawab({ petunjuk, hasil }: { petunjuk: string[]; hasil: Hasil }) {
  const pakai = kataTerpakai(petunjuk, hasil.teks)
  return (
    <div role="status">
      <p className="dibaca" lang="en">{hasil.teks}</p>
      <p className="angka">{kataBaku(hasil.teks).length} kata, sekitar {kecepatan(hasil)} kata per menit. Kata bantu terpakai: {pakai.length ? <span lang="en">{pakai.join(', ')}</span> : 'belum ada'}.</p>
    </div>
  )
}

function rangkum(s: Latihan, hasil: Record<string, Hasil>, siapa: string) {
  const baris = [`Latihan speaking: ${s.judul}, kelas ${s.kelas}`, ...(siapa ? [`Murid: ${siapa}`] : []), '']
  s.baca.forEach((x, i) => {
    const h = hasil[`b${i}`]
    if (!h) return
    const b = bandingkan(x.kalimat, h.teks, s.nama)
    baris.push(`Membaca ${i + 1}: ${b.terdengar} dari ${b.jumlah} kata terdengar. AI menulis: ${h.teks}`)
  })
  s.jawab.forEach((x, i) => {
    const h = hasil[`j${i}`]
    if (h) baris.push(`${x.tanya} ${h.teks}`)
  })
  return [...baris, '', 'Ditulis oleh AI dari rekaman, bisa keliru. Nilai diberikan guru.'].join('\n')
}

export function Speaking() {
  const { id = '' } = useParams()
  const { data: s, galat, lama, cobaLagi } = useApi<Latihan>(`/speaking/${encodeURIComponent(id)}`)
  const [hasil, setHasil] = useState<Record<string, Hasil>>({})
  const [siapa, setSiapa] = useState('')
  const [salin, setSalin] = useState('')
  useEffect(() => { document.title = s ? `${s.judul} | Pusat Modul` : 'Speaking | Pusat Modul' }, [s])
  if (galat?.status === 404) return <><h1>Latihan tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/speaking">Buka daftar latihan</Link></p></>
  if (galat) return <Keadaan judul="Latihan belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!s) return <Memuat tampil={lama} />
  const simpan = (k: string) => (teks: string, waktu: number) => { setHasil((h) => ({ ...h, [k]: { teks, lama: waktu } })); setSalin('') }
  const ringkasan = rangkum(s, hasil, siapa.trim())
  return (
    <>
      <p className="kecil" style={{ marginBottom: 16 }}><Link to="/speaking">Speaking</Link>, kelas {s.kelas}</p>
      <h1><span lang="en">{s.judul}</span>. <span className="dua">{s.ringkasan}</span></h1>
      <div className="tanda-baris">{s.jenjang.map((j) => <span className="tanda" key={j}>{JENJANG[j]}</span>)}<span className="tanda">{STATUS_UJIAN[s.status]}</span></div>
      <p style={{ marginTop: 24 }}>{s.situasi}</p>
      <p className="kecil" style={{ marginTop: 12 }}>Suaramu dikirim ke Cloudflare untuk ditulis AI, lalu tidak disimpan. AI hanya mengenali kata, jadi pengucapan dan nilai tetap ditentukan guru.</p>

      <section className="bagian">
        <h2>Membaca nyaring</h2>
        <p>Baca satu kalimat, lalu tekan berhenti.</p>
        <ol className="speaking">
          {s.baca.map((b, i) => (
            <li key={b.kalimat}>
              <p className="kalimat" lang="en">{b.kalimat}</p>
              <p className="kecil">{b.arti}</p>
              <Rekam detik={20} label={b.kalimat} selesai={simpan(`b${i}`)} />
              {hasil[`b${i}`] && <HasilBaca kalimat={b.kalimat} nama={s.nama} hasil={hasil[`b${i}`]!} />}
            </li>
          ))}
        </ol>
      </section>

      <section className="bagian">
        <h2>Menjawab pertanyaan</h2>
        <p>Jawab dengan kalimatmu sendiri. Kata bantu boleh dipakai.</p>
        <ol className="speaking">
          {s.jawab.map((j, i) => (
            <li key={j.tanya}>
              <p className="kalimat" lang="en">{j.tanya}</p>
              <p className="kecil">{j.arti}</p>
              <p className="kecil">Kata bantu: <span lang="en">{j.petunjuk.join(', ')}</span></p>
              <Rekam detik={j.detik} label={j.tanya} selesai={simpan(`j${i}`)} />
              {hasil[`j${i}`] && <HasilJawab petunjuk={j.petunjuk} hasil={hasil[`j${i}`]!} />}
              <p className="kunci"><b>Contoh jawaban:</b> <span lang="en">{j.contoh}</span></p>
            </li>
          ))}
        </ol>
      </section>

      {Object.keys(hasil).length > 0 && (
        <section className="bagian">
          <h2>Kirim hasil ke guru</h2>
          <p>Salin tulisannya, lalu tempel di pesan ke guru. Namamu tidak dikirim ke aplikasi.</p>
          <form className="saring satu" style={{ marginTop: 16 }} onSubmit={(e) => e.preventDefault()}>
            <label>Nama atau nomor absen<input value={siapa} maxLength={60} autoComplete="off" onChange={(e) => { setSiapa(e.target.value); setSalin('') }} /></label>
          </form>
          <p className="kunci bebas" style={{ marginTop: 16 }}>{ringkasan}</p>
          <button className="tombol" style={{ marginTop: 16 }} onClick={() => navigator.clipboard.writeText(ringkasan).then(() => setSalin('Hasil sudah disalin.'), () => setSalin('Belum bisa disalin. Blok tulisannya, lalu salin sendiri.'))}>Salin hasil</button>
          <p role="status" style={{ marginTop: 8 }}>{salin}</p>
        </section>
      )}

      <section className="bagian">
        <h2>Tanpa AI atau internet</h2>
        <p>{s.tanpaAi}</p>
      </section>

      <section className="bagian">
        <h2>Rubrik untuk guru</h2>
        <div className="gulir" role="region" aria-label="Rubrik speaking" tabIndex={0}>
          <table>
            <thead><tr><th>Aspek</th><th>Perlu bantuan</th><th>Cukup</th><th>Mahir</th></tr></thead>
            <tbody>{s.rubrik.map((r) => <tr key={r.aspek}><td>{r.aspek}</td><td>{r.perluBantuan}</td><td>{r.cukup}</td><td>{r.mahir}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  )
}
