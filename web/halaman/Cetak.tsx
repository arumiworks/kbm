import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { DIMENSI, JENJANG, MAPEL, TAHAP } from '../../skema/daftar.ts'
import { FORMAT, KERTAS } from '../../skema/format.ts'
import type { Bagian, KodeFormat, KodeKertas } from '../../skema/format.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { useApi } from '../data.ts'
import type { ModulLengkap } from '../data.ts'
import { DaftarSoal, IsiBahan, Kunci, barisStrategi, namaBahan } from '../komponen/Isi.tsx'
import { Butir, Keadaan, Memuat } from '../komponen/Dasar.tsx'

const IDENTITAS = {
  sekolah: ['Nama sekolah', 'Contoh: MI Nurul Ilmi'],
  tahun: ['Tahun pelajaran', 'Contoh: 2026/2027'],
  semester: ['Semester', 'Contoh: 1'],
  guru: ['Nama guru', ''],
  nipGuru: ['NIP guru', 'Boleh dikosongkan'],
  kepala: ['Nama kepala sekolah', ''],
  nipKepala: ['NIP kepala sekolah', 'Boleh dikosongkan'],
  tempat: ['Tempat dan tanggal', 'Contoh: Demak, 4 Januari 2027'],
} as const
type Identitas = Partial<Record<keyof typeof IDENTITAS, string>>
/** Dicetak setelah tanda tangan. */
const LAMPIRAN: readonly Bagian[] = ['bahan', 'kunci']
const SIMPANAN = 'cetak-identitas'

const bacaSimpanan = (): Identitas => {
  try {
    return JSON.parse(localStorage.getItem(SIMPANAN) ?? '{}')
  } catch {
    return {}
  }
}

export function Cetak() {
  const { id = '', versi = '', format = '' } = useParams()
  const pindah = useNavigate()
  const { data: m, galat, lama, cobaLagi } = useApi<ModulLengkap>(`/modul/${encodeURIComponent(id)}/versi/${encodeURIComponent(versi)}`)
  const [kertas, setKertas] = useState<KodeKertas>('a4')
  const [identitas, setIdentitas] = useState(bacaSimpanan)
  const kode = format as KodeFormat
  const f = Object.hasOwn(FORMAT, format) ? FORMAT[kode] : undefined

  // Judul halaman menjadi nama berkas saat disimpan sebagai PDF.
  useEffect(() => { document.title = m && f ? `${f.nama} ${m.isi.judul} kelas ${m.isi.kelas}` : 'Cetak | Pusat Modul' }, [m, f])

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
    <>
      <style>{`@page { size: ${lebar}mm ${tinggi}mm; margin: 18mm; }`}</style>
      <div className="alat-cetak">
        <p className="kecil"><Link to={`/modul/${id}/versi/${versi}`}>Kembali ke modul</Link></p>
        <h1>Cetak {f.nama}. <span className="dua">{m.isi.judul}.</span></h1>
        <p>{f.keterangan}</p>
        <div className="pilihan">
          <Pilih judul="Format" nama="format" nilai={kode} isi={FORMAT} ubah={(k) => pindah(`/modul/${id}/versi/${versi}/cetak/${k}`, { replace: true })} />
          <Pilih judul="Kertas" nama="kertas" nilai={kertas} isi={KERTAS} ubah={setKertas} />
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
        <button className="tombol utama" onClick={() => window.print()}>Cetak dokumen</button>
        <p className="kecil">Untuk membuat PDF, pilih "Simpan sebagai PDF" di jendela cetak. Pilih kertas {KERTAS[kertas].nama} juga di sana.</p>
      </div>
      <Dokumen m={m} kode={kode} identitas={identitas} lebar={lebar} />
    </>
  )
}

function Pilih<K extends string>({ judul, nama, nilai, isi, ubah }: { judul: string; nama: string; nilai: K; isi: Record<K, { nama: string }>; ubah: (k: K) => void }) {
  return (
    <fieldset className="sakelar">
      <legend>{judul}</legend>
      <div>
        {(Object.keys(isi) as K[]).map((k) => (
          <label key={k}><input type="radio" name={nama} checked={k === nilai} onChange={() => ubah(k)} /><span>{isi[k].nama}</span></label>
        ))}
      </div>
    </fieldset>
  )
}

function Dokumen({ m, kode, identitas: d, lebar }: { m: ModulLengkap; kode: KodeFormat; identitas: Identitas; lebar: number }) {
  const { isi } = m
  const f = FORMAT[kode]
  const baris: [string, string][] = [
    ['Sekolah', d.sekolah || '....................'],
    ['Mata pelajaran', MAPEL[isi.mapel]],
    ['Jenjang, kelas, fase', `${isi.jenjang.map((j) => JENJANG[j]).join('/')}, kelas ${isi.kelas}, Fase ${isi.fase}`],
    ['Semester, tahun', `${d.semester || '....'}, ${d.tahun || '....................'}`],
    ['Alokasi waktu', `${isi.alokasi.pertemuan} pertemuan, masing-masing ${isi.alokasi.menitPerPertemuan} menit`],
  ]
  return (
    <article className="kertas" style={{ maxWidth: `${lebar}mm` }} aria-label={`Pratinjau ${f.nama}`}>
      <header>
        <p>{f.panjang}</p>
        <h2>{isi.judul}</h2>
        {m.status !== 'terbit' && <p className="peringatan">{m.status === 'contoh' ? 'Contoh. Belum ditinjau guru.' : m.status === 'arsip' ? 'Arsip. Modul ini tidak dipakai lagi.' : 'Perlu ditinjau ulang karena acuannya berubah.'}</p>}
      </header>
      <table className="jati-diri"><tbody>{baris.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
      {f.bagian.map((b) => !LAMPIRAN.includes(b) && <Seksi key={b} bagian={b} isi={isi} />)}
      <div className="tanda-tangan">
        <Pengesah peran="Mengetahui, kepala sekolah" nama={d.kepala} nip={d.nipKepala} />
        <Pengesah tempat={d.tempat} peran="Guru" nama={d.guru} nip={d.nipGuru} />
      </div>
      {f.bagian.map((b) => LAMPIRAN.includes(b) && <Seksi key={b} bagian={b} isi={isi} />)}
      <footer>
        Pusat Modul, {m.id}, versi {m.versi}. {isi.lisensi}. Acuan: {m.acuan.map((a) => a.judul).join('; ')}.
      </footer>
    </article>
  )
}

function Pengesah({ tempat, peran, nama, nip }: { tempat?: string; peran: string; nama?: string; nip?: string }) {
  return <div><p>{tempat || '\u00a0'}</p><p>{peran}</p><p className="nama">{nama || '................................'}</p>{nip && <p>NIP {nip}</p>}</div>
}

function Seksi({ bagian, isi }: { bagian: Bagian; isi: IsiModul }) {
  const { perencanaan: p, evaluasi: e, strategi: s } = isi
  const S = (judul: string, anak: ReactNode) => <section><h3>{judul}</h3>{anak}</section>
  switch (bagian) {
    case 'capaian': return S('Capaian pembelajaran', <p>{p.capaian}</p>)
    case 'tujuan': return S('Tujuan pembelajaran', <ol>{p.tujuan.map((t) => <li key={t.id}>{t.teks}</li>)}</ol>)
    case 'kesiapan': return S('Kesiapan murid', <><h4>Yang sudah dikuasai</h4><Butir isi={p.prasyarat} /><h4>Asesmen awal</h4><Butir isi={p.asesmenAwal} /></>)
    case 'dimensi': return S('Dimensi profil lulusan', <p>{p.dimensi.map((d) => DIMENSI[d]).join(', ')}</p>)
    case 'kbc': return p.topikKbc ? S('Topik Kurikulum Berbasis Cinta', <p>{p.topikKbc}</p>) : null
    case 'strategi': return s ? S('Strategi dan konteks', <table><tbody>{barisStrategi(s).map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>) : null
    case 'materi': return p.karakteristikMateri || p.lintasDisiplin || p.miskonsepsi ? S('Materi', <>
      {p.karakteristikMateri && <p>{p.karakteristikMateri}</p>}
      {p.lintasDisiplin && <><h4>Lintas disiplin</h4><p>{p.lintasDisiplin}</p></>}
      {p.miskonsepsi && <><h4>Kekeliruan yang sering muncul</h4><ul>{p.miskonsepsi.map((m) => <li key={m.keliru}>{m.keliru} {m.luruskan}</li>)}</ul></>}
    </>) : null
    case 'alat': return S('Alat dan bahan', <Butir isi={p.alatBahan} />)
    case 'kerangka': return S('Kerangka pembelajaran', (
      <table><tbody>
        {[['Praktik pedagogis', p.praktikPedagogis], ['Kemitraan', p.kemitraan], ['Lingkungan belajar', p.lingkungan], ['Teknologi', p.teknologi]].map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}
      </tbody></table>
    ))
    case 'langkah':
    case 'langkah-lengkap': return S('Langkah pembelajaran', isi.pelaksanaan.map((t, i) => (
      <div key={t.judul}>
        <h4>Pertemuan {i + 1}: {t.judul}</h4>
        <table><tbody>
          {t.langkah.map((l, n) => (
            <tr key={n}><th scope="row">{TAHAP[l.tahap]}<br /><small>{l.menit} menit</small></th>
              <td>{l.kegiatan}
                {bagian === 'langkah-lengkap' && l.dibantu && <p><i>Untuk murid yang perlu bantuan:</i> {l.dibantu}</p>}
                {bagian === 'langkah-lengkap' && l.menantang && <p><i>Untuk murid yang siap lebih:</i> {l.menantang}</p>}
              </td></tr>
          ))}
        </tbody></table>
      </div>
    )))
    case 'penilaian': return S('Penilaian', <><h4>Selama pembelajaran</h4><Butir isi={e.formatif} /><h4>Soal</h4><DaftarSoal soal={e.soal} kunci={false} />{e.ketuntasan && <><h4>Mengolah nilai</h4><p>{e.ketuntasan}</p></>}</>)
    case 'rubrik': return S('Rubrik', (
      <table>
        <thead><tr><th scope="col">Kriteria</th><th scope="col">Perlu bantuan</th><th scope="col">Cukup</th><th scope="col">Mahir</th></tr></thead>
        <tbody>{e.rubrik.map((r) => <tr key={r.kriteria}><th scope="row">{r.kriteria}</th><td>{r.perluBantuan}</td><td>{r.cukup}</td><td>{r.mahir}</td></tr>)}</tbody>
      </table>
    ))
    case 'tindak-lanjut': return S('Tindak lanjut', <><h4>Remedial</h4><Butir isi={e.remedial} /><h4>Pengayaan</h4><Butir isi={e.pengayaan} /></>)
    case 'refleksi': return S('Refleksi', <><h4>Untuk guru</h4><Butir isi={e.refleksiGuru} /><h4>Untuk murid</h4><Butir isi={e.refleksiMurid} /></>)
    case 'kunci': return (
      <section className="lembar">
        <h3>Kunci jawaban, untuk guru</h3>
        <ol>{e.soal.map((x) => <li key={x.pertanyaan}>{x.kunci}</li>)}</ol>
        {isi.bahanAjar.map((b) => b.kunci && <div key={b.judul}><h4>{namaBahan(b)}</h4><Kunci>{b.kunci}</Kunci></div>)}
      </section>
    )
    case 'bahan': return (
      <>
        {isi.bahanAjar.map((b) => <section className="lembar" key={b.judul}><h3>Lampiran: {namaBahan(b)}</h3><IsiBahan b={b} /></section>)}
        {isi.gambar.map((g) => <figure key={g.berkas}><img src={`/bahan/${g.berkas}`} alt={g.alt} /><figcaption>{g.sumber}, {g.lisensi}</figcaption></figure>)}
      </>
    )
  }
}
