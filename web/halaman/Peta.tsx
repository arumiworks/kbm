import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { JENJANG, STATUS, faseDariKelas } from '../../skema/daftar.ts'
import type { Jenjang, Status } from '../../skema/daftar.ts'
import { JENIS_CATATAN } from '../../skema/capaian.ts'
import type { Capaian } from '../../skema/capaian.ts'
import { JENIS_MAPEL } from '../../skema/peta.ts'
import type { Topik } from '../../skema/peta.ts'
import { RENCANA } from '../../skema/rencana.ts'
import { useApi } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Pilih } from '../komponen/Pilih.tsx'

type Baris = { id: string; kode: string; nama: string; jenis: keyof typeof JENIS_MAPEL; kelas: number; jenjang: Jenjang[]; dikurasi: boolean; jumlah: number }
type Isian = Baris & { terisi: number; terbit: number }
export type RinciPeta = Rinci
type Butir = Capaian['capaian'][number]
type Rinci = Baris & { jamResmi: number | null; naskah: string[]; capaian: Butir[]; topik: (Topik & { modul: { id: string; judul: string; status: Status; varian: string | null }[] })[] }

const PILIHAN = Object.fromEntries(Object.entries(JENJANG).map(([k, nama]) => [k, { nama }])) as Record<Jenjang, { nama: string }>

export function DaftarPeta() {
  const [saring, setSaring] = useSearchParams()
  const diminta = saring.get('jenjang') ?? ''
  const jenjang = (Object.hasOwn(JENJANG, diminta) ? diminta : 'sd') as Jenjang
  const { data, galat, lama, cobaLagi } = useApi<{ peta: Isian[] }>('/peta')
  useEffect(() => { document.title = 'Peta kurikulum | Pusat Modul' }, [])
  const baris = data?.peta.filter((p) => p.jenjang.includes(jenjang)) ?? []
  const kelas = [...new Set(baris.map((b) => b.kelas))].sort()
  const mapel = [...new Map(baris.map((b) => [b.kode, b])).values()]
  const jumlah = baris.reduce((n, b) => n + b.jumlah, 0), terisi = baris.reduce((n, b) => n + b.terisi, 0)
  return (
    <>
      <h1>Peta kurikulum. <span className="dua">Topik yang sudah dan belum punya modul.</span></h1>
      <div style={{ marginTop: 32 }}><Pilih judul="Jenjang" nama="jenjang" nilai={jenjang} isi={PILIHAN} ubah={(j) => setSaring({ jenjang: j }, { replace: true })} /></div>
      <div className="hasil">
        {galat ? <Keadaan judul="Peta belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan> : !data ? <Memuat tampil={lama} /> : baris.length === 0 ? <Keadaan judul="Belum ada topik">Peta untuk jenjang ini belum diisi.</Keadaan> : (
          <>
            <p role="status"><strong>{terisi} dari {jumlah} topik {JENJANG[jenjang]}</strong> sudah punya modul.</p>
            <div className="gulir" role="region" aria-label={`Peta ${JENJANG[jenjang]}`} tabIndex={0}>
              <table className="peta">
                <thead><tr><th scope="col">Mata pelajaran</th>{kelas.map((k) => <th scope="col" key={k}>Kelas {k}</th>)}</tr></thead>
                <tbody>
                  {mapel.map((m) => (
                    <tr key={m.kode}>
                      <th scope="row">{m.nama}{m.jenis !== 'wajib' && <span className="kecil"><br />{JENIS_MAPEL[m.jenis]}</span>}</th>
                      {kelas.map((k) => {
                        const b = baris.find((x) => x.kode === m.kode && x.kelas === k)
                        return <td key={k}>{b && <Link className={b.terisi ? 'ada' : undefined} to={`/peta/${b.id}`} aria-label={`${m.nama} kelas ${k}: ${b.terisi} dari ${b.jumlah} topik punya modul`}>{b.terisi} / {b.jumlah}</Link>}</td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  )
}

export function Peta() {
  const { id = '' } = useParams()
  const { data: p, galat, lama, cobaLagi } = useApi<Rinci>(`/peta/${encodeURIComponent(id)}`)
  const [disalin, setDisalin] = useState<string>()
  useEffect(() => { document.title = p ? `${p.nama} kelas ${p.kelas} | Pusat Modul` : 'Peta kurikulum | Pusat Modul' }, [p])
  if (galat?.status === 404) return <><h1>Peta tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/peta">Buka peta kurikulum</Link></p></>
  if (galat) return <Keadaan judul="Peta belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!p) return <Memuat tampil={lama} />
  const salin = (t: Topik) =>
    navigator.clipboard.writeText(`Buat modul ajar untuk topik ${t.kode}, "${t.judul}", ${p.nama} kelas ${p.kelas}. Pakai skill buat-modul di repositori arumiworks/kbm.`)
      .then(() => setDisalin(t.kode), () => setDisalin(undefined))
  const fase = faseDariKelas(p.kelas)
  const total = (c?: string) => p.topik.filter((t) => c === undefined || t.cabang === c).reduce((n, t) => n + (t.jp ?? 0), 0)
  const perCabang = p.jamResmi !== null && total() !== p.jamResmi
  const namaCp = (b: Butir) => [b.cabang, b.elemen, b.subelemen].filter(Boolean).join(', ')
  const dasar = (t: Topik) => [...new Set(p.capaian.filter((b) => t.cp?.includes(b.kode)).map((b) => [b.elemen, b.subelemen].filter(Boolean).join(', ')))].join('; ')
  const bagian = [...new Set(p.topik.map((t) => `${t.cabang ?? ''}|${t.semester}`))]
  return (
    <>
      <p className="kecil" style={{ marginBottom: 16 }}><Link to={`/peta?jenjang=${p.jenjang[0]}`}>Peta kurikulum</Link>, {p.jenjang.map((j) => JENJANG[j]).join(' dan ')}</p>
      <h1>{p.nama} kelas {p.kelas}. <span className="dua">{p.topik.filter((t) => t.modul.length).length} dari {p.jumlah} topik punya modul.</span></h1>
      {!p.dikurasi && <p style={{ marginTop: 24 }}>Daftar topik ini masih ditinjau, jadi urutan dan jamnya bisa berubah.</p>}
      <section className="bagian" style={{ marginTop: 32 }}>
        <h2>Rencana setahun</h2>
        <p>Atur urutan topik dan minggu efektifnya, lalu cetak.</p>
        <div className="aksi" style={{ marginTop: 16 }}>{Object.entries(RENCANA).map(([k, x]) => <Link className="tombol" key={k} to={`/peta/${p.id}/rencana/${k}`} aria-label={`Cetak ${x.panjang}`}>{x.nama}</Link>)}</div>
      </section>
      <section className="bagian">
        <h2>Dasar resminya</h2>
        <div className="dasar">
          {p.capaian.length > 0
            ? <p>Wajib dicapai: Capaian Pembelajaran (CP) Fase {fase}, yang tercapai di akhir kelas {{ A: 2, B: 4, C: 6, D: 9 }[fase]}. Tujuan dan urutan topik di bawah adalah susunan SIGRAK. Guru boleh mengubahnya selama CP tercapai.</p>
            : p.jenis === 'mulok'
              ? <p>Muatan lokal tidak punya CP nasional. Isinya ditetapkan pemerintah daerah, jadi cocokkan dengan aturan daerahmu.</p>
              : <p>Belum ada CP Fase {fase} untuk mata pelajaran ini.</p>}
          {p.jamResmi !== null && <p>Jumlahnya {perCabang ? p.jamResmi : total()} jam pelajaran setahun{perCabang && ' untuk setiap cabang'}, sama dengan struktur kurikulum resmi.</p>}
          {p.jamResmi === null && p.jenis !== 'mulok' && <p>Mata pelajaran ini tidak ada di struktur kurikulum kelas {p.kelas}.</p>}
          {p.naskah.length > 0 && <p className="kecil">Naskah: {p.naskah.join('; ')}.</p>}
        </div>
        {p.capaian.length > 0 && (
          <details className="cp">
            <summary>Baca teks CP Fase {fase}</summary>
            <dl>{p.capaian.map((b) => <div key={b.kode}><dt>{namaCp(b)}</dt><dd>{b.teks}</dd></div>)}</dl>
          </details>
        )}
      </section>
      {bagian.map((b) => {
        const [cabang, semester] = b.split('|')
        return (
          <section className="bagian" key={b}>
            <h2>{cabang && `${cabang}, s`}{!cabang && 'S'}emester {semester}</h2>
            <ol className="topik">
              {p.topik.filter((t) => (t.cabang ?? '') === cabang && String(t.semester) === semester).map((t) => (
                <li key={t.kode}>
                  <h3>{t.judul}</h3>
                  {t.jp != null && <p className="kecil angka">{t.jp} jam pelajaran</p>}
                  {t.cp && <p className="kecil">CP: {dasar(t)}</p>}
                  {t.catatan && <p><span className="tanda">{JENIS_CATATAN[t.catatan.jenis]}</span> {t.catatan.teks}</p>}
                  <ul>{t.tujuan.map((x) => <li key={x}>{x}</li>)}</ul>
                  {t.modul.map((m) => <p key={m.id}><Link to={`/modul/${m.id}`}>{m.judul}</Link>{m.varian && `, ${m.varian.toLowerCase()}`} <span className="tanda">{STATUS[m.status]}</span></p>)}
                  {t.modul.length === 0 && <button className="tombol kecil-tombol" onClick={() => salin(t)} aria-label={`Salin perintah untuk agent: ${t.judul}`}>{disalin === t.kode ? 'Perintah disalin' : 'Salin perintah untuk agent'}</button>}
                </li>
              ))}
            </ol>
          </section>
        )
      })}
      <p className="kecil" style={{ marginTop: 32 }}>Topik, tujuan, dan urutannya dari kurikulum SIGRAK.</p>
    </>
  )
}
