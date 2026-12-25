import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import type { Topik } from '../../skema/peta.ts'
import { BULAN, MINGGU_SEBULAN, RENCANA, bagiMinggu, cabangTerpisah, jadiSusunan, jpSeminggu, jumlahMinggu, pindahTopik, susunRencana, totalJp } from '../../skema/rencana.ts'
import type { BarisRencana, KodeRencana, Semester } from '../../skema/rencana.ts'
import { useApi } from '../data.ts'
import { HasilPdf, IsianIdentitas, useIdentitas, usePdf } from '../komponen/Cetakan.tsx'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Pilih } from '../komponen/Pilih.tsx'
import { susunRencanaPdf } from '../pdf/rencana.ts'
import type { BahanRencana } from '../pdf/rencana.ts'
import { JP_MAKS, SEMINGGU_MAKS, bacaPilihan, useRencana } from '../rencana.ts'
import type { RinciPeta } from './Peta.tsx'

type Sefase = { kelas: { id: string; kelas: number; topik: Topik[] }[] }
const SEMESTER = { 1: { nama: '1' }, 2: { nama: '2' } } as const

export function Rencana() {
  const { id = '', jenis = '' } = useParams()
  const satu = useApi<RinciPeta>(`/peta/${encodeURIComponent(id)}`)
  const fase = useApi<Sefase>(`/peta/${encodeURIComponent(id)}/fase`)
  const galat = satu.galat ?? fase.galat
  if (!Object.hasOwn(RENCANA, jenis) || galat?.status === 404)
    return <><h1>Dokumen tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/peta">Buka peta kurikulum</Link></p></>
  if (galat) return <Keadaan judul="Rencana belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: () => { satu.cobaLagi(); fase.cobaLagi() } }}>{galat.pesan}</Keadaan>
  if (!satu.data || !fase.data) return <Memuat tampil={satu.lama || fase.lama} />
  return <Susun key={satu.data.id} p={satu.data} sefase={fase.data.kelas} jenis={jenis as KodeRencana} />
}

function Susun({ p, sefase, jenis }: { p: RinciPeta; sefase: Sefase['kelas']; jenis: KodeRencana }) {
  const pindah = useNavigate()
  const terpisah = useMemo(() => cabangTerpisah(p.topik, p.jamResmi), [p])
  const [dipilih, setCabang] = useState(terpisah[0] ?? '')
  const [kertas, setKertas] = useState<KodeKertas>('a4')
  const [semester, setSemester] = useState<Semester>(1)
  const [identitas, isiIdentitas] = useIdentitas()
  const [ulang, setUlang] = useState(0)
  const cabang = terpisah.length ? dipilih : ''
  const { pilihan, kalender, tersimpan, gantiPilihan, gantiKalender } = useRencana(p.id, p.kelas, cabang)

  const topik = useMemo(() => p.topik.filter((t) => !cabang || t.cabang === cabang), [p, cabang])
  const baris = useMemo(() => susunRencana(topik, pilihan.susunan), [topik, pilihan.susunan])
  const baku = jpSeminggu(topik, p.kelas)
  const seminggu = pilihan.seminggu ?? baku
  const minggu = kalender.minggu
  const f = RENCANA[jenis]
  const mapel = cabang ? `${p.nama}, ${cabang}` : p.nama
  const nama = `${f.nama} ${mapel} kelas ${p.kelas}${jenis === 'promes' ? ` semester ${semester}` : ''}`
  useEffect(() => { document.title = `${nama} | Pusat Modul` }, [nama])

  const bahan = useMemo((): BahanRencana => {
    const kelas = sefase.map((k) => k.kelas === p.kelas ? { kelas: k.kelas, baris, diatur: !!pilihan.susunan } : (() => {
      const { susunan } = bacaPilihan(k.id, cabang)
      return { kelas: k.kelas, baris: susunRencana(k.topik.filter((t) => !cabang || t.cabang === cabang), susunan), diatur: !!susunan }
    })())
    return { id: p.id, nama: p.nama, mapel: p.mapel, kelas: p.kelas, jenjang: p.jenjang, cabang: cabang || undefined, capaian: p.capaian, naskah: p.naskah, baris, sefase: kelas, kalender: minggu, seminggu, disesuaikan: jenis === 'atp' ? kelas.some((k) => k.diatur) : !!pilihan.susunan }
  }, [p, sefase, cabang, baris, pilihan.susunan, minggu, seminggu, jenis])
  const pdf = usePdf(useMemo(() => async () => susunRencanaPdf(bahan, jenis, semester, identitas, kertas), [bahan, jenis, semester, identitas, kertas, ulang]))

  const atur = (b: BarisRencana[]) => gantiPilihan({ ...pilihan, susunan: jadiSusunan(b) })
  const setahun = useMemo(() => totalJp(susunRencana(topik)), [topik]), kini = totalJp(baris)
  const muat = ([1, 2] as const).map((s) => bagiMinggu(baris.filter((b) => b.semester === s), minggu[s], seminggu))
  const catatan = baris.filter((b) => b.catatan)
  return (
    <div className="alat-cetak">
      <p className="kecil"><Link to={`/peta/${p.id}`}>Kembali ke {p.nama} kelas {p.kelas}</Link></p>
      <h1>{f.panjang}. <span className="dua">{mapel} kelas {p.kelas}.</span></h1>
      <p>{f.keterangan}{jenis === 'atp' && sefase.length > 1 && ` ATP ini memuat kelas ${sefase.map((k) => k.kelas).join(' dan ')}, karena alurnya harus tuntas satu fase.`}</p>
      {!p.dikurasi && <p>Daftar topik ini masih ditinjau, jadi periksa urutan dan jamnya sebelum dicetak.</p>}
      {catatan.length > 0 && <p>{catatan.length} topik tidak sepenuhnya cocok dengan CP fasenya: {catatan.map((b) => b.judul).join('; ')}. <Link to={`/peta/${p.id}`}>Baca catatannya</Link></p>}
      <div className="pilihan">
        <Pilih judul="Dokumen" nama="dokumen" nilai={jenis} isi={RENCANA} ubah={(k) => pindah(`/peta/${p.id}/rencana/${k}`, { replace: true })} />
        {jenis === 'promes' && <Pilih judul="Semester" nama="semester" nilai={String(semester) as '1' | '2'} isi={SEMESTER} ubah={(s) => setSemester(Number(s) as Semester)} />}
        <Pilih judul="Kertas" nama="kertas" nilai={kertas} isi={KERTAS} ubah={setKertas} />
      </div>
      {terpisah.length > 0 && <label className="pilih-cabang">Cabang yang diajarkan<select value={cabang} onChange={(e) => setCabang(e.target.value)}>{terpisah.map((c) => <option key={c}>{c}</option>)}</select></label>}

      <details>
        <summary>Atur urutan topik dan jam pelajaran</summary>
        <p>Topik di tepi semester pindah ke semester sebelahnya kalau digeser lagi.</p>
        {([1, 2] as const).map((s) => (
          <section key={s} aria-label={`Topik semester ${s}`}>
            <h2>Semester {s}, <span className="angka">{totalJp(baris, s)} JP</span></h2>
            <ol className="atur-topik">
              {baris.map((b, i) => b.semester === s && (
                <li key={b.kode}>
                  <span>{i + 1}. {b.judul}{b.cabang && !cabang && ` (${b.cabang})`}</span>
                  <IsianJp label={`Jam pelajaran ${b.judul}`} nilai={b.jp} ubah={(jp) => atur(baris.map((x) => (x === b ? { ...x, jp } : x)))} />
                  <button className="tombol" disabled={i === 0 && s === 1} onClick={() => atur(pindahTopik(baris, b.kode, -1))} aria-label={`Naikkan ${b.judul}`}>Naik</button>
                  <button className="tombol" disabled={i === baris.length - 1 && s === 2} onClick={() => atur(pindahTopik(baris, b.kode, 1))} aria-label={`Turunkan ${b.judul}`}>Turun</button>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <p role="status">{kini === setahun ? `Jumlahnya ${kini} JP setahun, sama dengan peta kurikulum.` : `Jumlahnya ${kini} JP setahun. Peta kurikulum memakai ${setahun} JP, jadi ${kini > setahun ? `kurangi ${kini - setahun}` : `tambah ${setahun - kini}`} JP supaya sama.`}</p>
        {pilihan.susunan && <button className="tombol kecil-tombol" onClick={() => gantiPilihan({ ...(pilihan.seminggu ? { seminggu: pilihan.seminggu } : {}) })}>Kembalikan susunan awal</button>}
      </details>

      {jenis !== 'atp' && (
        <details>
          <summary>Atur minggu efektif</summary>
          <p>{kalender.diatur ? 'Minggu ini dipakai untuk semua mata pelajaran di perangkatmu.' : 'Centang awal ini perkiraan untuk 2026/2027. Cocokkan dengan kalender pendidikan daerah dan sekolahmu.'} Minggu ke-1 dimulai pada Senin pertama di bulan itu.{p.kelas === 6 || p.kelas === 9 ? ' Kelas 6 dan 9 punya pilihan minggu sendiri.' : ''}</p>
          <label className="seminggu">Jam pelajaran seminggu<IsianJp label="Jam pelajaran seminggu" nilai={seminggu} min={1} maks={SEMINGGU_MAKS} ubah={(n) => { const { seminggu: _, ...lain } = pilihan; gantiPilihan(n === baku ? lain : { ...lain, seminggu: n }) }} /></label>
          {([1, 2] as const).filter((s) => jenis === 'prota' || s === semester).map((s) => (
            <div className="gulir" key={s} role="region" aria-label={`Minggu efektif semester ${s}`} tabIndex={0}>
              <table className="minggu">
                <caption>Semester {s}, {jumlahMinggu(minggu[s])} minggu efektif</caption>
                <thead><tr><th scope="col">Bulan</th>{Array.from({ length: MINGGU_SEBULAN }, (_, i) => <th scope="col" key={i}>{i + 1}</th>)}</tr></thead>
                <tbody>{BULAN[s].map((b, n) => (
                  <tr key={b}><th scope="row">{b}</th>{Array.from({ length: MINGGU_SEBULAN }, (_, i) => {
                    const m = n * MINGGU_SEBULAN + i
                    return <td key={i}><label><input type="checkbox" checked={minggu[s][m]} onChange={(e) => gantiKalender({ ...minggu, [s]: minggu[s].map((x, y) => (y === m ? e.target.checked : x)) })} aria-label={`${b} minggu ke-${i + 1}`} /></label></td>
                  })}</tr>
                ))}</tbody>
              </table>
            </div>
          ))}
          {kalender.diatur && <button className="tombol kecil-tombol" onClick={() => gantiKalender(undefined)}>Kembalikan minggu awal</button>}
        </details>
      )}
      <IsianIdentitas identitas={identitas} isi={isiIdentitas} tanpa={['semester']} kelas={p.kelas} />
      {!tersimpan && <p role="alert">Perubahan ini belum tersimpan karena penyimpanan browser penuh atau dimatikan. PDF tetap memakainya selama halaman terbuka.</p>}
      {jenis !== 'atp' && ([1, 2] as const).map((s) => (jenis === 'prota' || s === semester) && muat[s - 1]!.kurang > 0 && <p key={s} role="alert">{muat[s - 1]!.kurang} JP di semester {s} belum mendapat minggu. Tambah minggu efektif, atau kurangi jam topiknya.</p>)}
      <HasilPdf pdf={pdf} nama={nama} kertas={kertas} cobaLagi={() => setUlang((n) => n + 1)} />
    </div>
  )
}

/** Angka boleh kosong selagi diketik. Yang disimpan hanya angka yang sah. */
function IsianJp({ label, nilai, ubah, min = 0, maks = JP_MAKS }: { label: string; nilai: number; ubah: (n: number) => void; min?: number; maks?: number }) {
  const [teks, setTeks] = useState<string>()
  return <input className="jp" type="number" inputMode="numeric" min={min} max={maks} aria-label={label} value={teks ?? nilai} onBlur={() => setTeks(undefined)}
    onChange={(e) => { setTeks(e.target.value); const n = Number(e.target.value); if (e.target.value !== '' && Number.isInteger(n) && n >= min && n <= maks) ubah(n) }} />
}
