import { Fragment, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router'
import { DIMENSI, MAPEL, PRINSIP, TAHAP } from '../../skema/daftar.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { tanggalIndonesia, useApi } from '../data.ts'
import type { ModulLengkap, Riwayat } from '../data.ts'
import { barisStrategi, gambarUntuk, namaBahan } from '../../skema/susun.ts'
import { sebutanGuru } from '../../skema/pengajar.ts'
import { catat, jumlahBerlaku, terapkan } from '../../skema/sesuaikan.ts'
import { useUbahan, versiLainDiubah } from '../ubahan.ts'
import { Penyunting, Tetap, Ubah } from '../komponen/Ubah.tsx'
import { DaftarSoal, IsiBahan, Kunci } from '../komponen/Isi.tsx'
import { Gambar } from '../komponen/Gambar.tsx'
import { Butir, Keadaan, Memuat, TandaModul } from '../komponen/Dasar.tsx'

const TAB = { perencanaan: 'Perencanaan', pelaksanaan: 'Pelaksanaan', evaluasi: 'Evaluasi', bahan: 'Bahan ajar' } as const
type NamaTab = keyof typeof TAB
const urutan = Object.keys(TAB) as NamaTab[]

export function Modul() {
  const { id = '', versi } = useParams()
  const jalur = `/modul/${encodeURIComponent(id)}`
  const { data: m, galat, lama, cobaLagi } = useApi<ModulLengkap>(versi ? `${jalur}/versi/${encodeURIComponent(versi)}` : jalur)
  const { data: riwayat } = useApi<Riwayat>(`${jalur}/versi`)
  const [tab, setTab] = useState<NamaTab>('perencanaan')
  const [menyunting, setMenyunting] = useState(false)
  const [yakin, setYakin] = useState(false)
  const { ubahan, tersimpan, ganti } = useUbahan(id, m?.versi)
  const tombol = useRef<Partial<Record<NamaTab, HTMLButtonElement | null>>>({})
  useEffect(() => { document.title = m ? `${m.isi.judul} | Pusat Modul` : 'Modul | Pusat Modul' }, [m])

  if (galat?.status === 404)
    return <><h1>Modul tidak ditemukan. <span className="dua">Alamatnya mungkin salah.</span></h1><p style={{ marginTop: 24 }}><Link to="/">Buka katalog modul</Link></p></>
  if (galat) return <Keadaan judul="Modul belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan>
  if (!m) return <Memuat tampil={lama} />

  const tekan = (e: KeyboardEvent) => {
    const geser = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!geser) return
    e.preventDefault()
    const baru = urutan[(urutan.indexOf(tab) + geser + urutan.length) % urutan.length]!
    setTab(baru)
    tombol.current[baru]?.focus()
  }
  const pilih = (t: NamaTab) => {
    setTab(t)
    tombol.current[t]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }
  const isi = terapkan(m.isi, ubahan)
  const berubah = jumlahBerlaku(m.isi, ubahan)
  const lainnya = versiLainDiubah(id, m.versi)
  const kini = m.pilihan.find((p) => p.id === m.id)
  return (
    <>
      <p className="kecil" style={{ marginBottom: 16 }}><Link to="/">Katalog</Link>, {MAPEL[isi.mapel]}, kelas {isi.kelas}, Fase {isi.fase}</p>
      <h1>{isi.judul}. <span className="dua">{isi.ringkasan}</span></h1>
      <TandaModul jenjang={isi.jenjang} status={m.status} />
      {m.versi !== m.versiTerbaru && <p style={{ marginTop: 24 }}>Kamu membuka versi lama, {m.versi}. <Link to={`/modul/${id}`}>Buka versi {m.versiTerbaru}</Link></p>}

      {lainnya.map((v) => <p key={v} style={{ marginTop: 24 }}>Kamu pernah mengubah versi {v}. <Link to={`/modul/${id}/versi/${v}`}>Buka perubahanmu</Link></p>)}

      {kini && m.pilihan.length > 1 && (
        <section className="bagian" aria-labelledby="pilihan-judul">
          <h2 id="pilihan-judul">Pilih pendekatan</h2>
          <p>Tujuan, capaian, konsep pokok, dan rubriknya sama. Yang berbeda kegiatan dan bahannya.</p>
          <ul className="pilihan-pendekatan">
            {m.pilihan.map((p) => (
              <li key={p.id}><Link to={`/modul/${p.id}`} aria-current={p.id === m.id ? 'page' : undefined}><b>{p.nama}</b><span>{p.cocok}</span></Link></li>
            ))}
          </ul>
        </section>
      )}

      <div className="aksi">
        <Link className="tombol utama" to={`/modul/${id}/versi/${m.versi}/cetak/rpm`}>Cetak dokumen</Link>
        <Link className="tombol" to={`/modul/${id}/versi/${m.versi}/tampil`}>Tampilkan di kelas</Link>
        <button className="tombol" aria-pressed={menyunting} onClick={() => { setMenyunting(!menyunting); setYakin(false) }}>{menyunting ? 'Selesai mengubah' : 'Sesuaikan untuk kelasku'}</button>
      </div>
      {(menyunting || berubah > 0) && (
        <div className="kartu sesuaikan">
          {menyunting && <p>Ubah bagian yang punya kotak isian: konteks, alat, kegiatan, waktu, tindak lanjut, dan LKPD. Tujuan, capaian, konsep pokok, soal, dan rubrik tetap.</p>}
          <p role="status">{!tersimpan ? 'Perubahan belum tersimpan. Penyimpanan di perangkat ini penuh atau dimatikan.' : berubah > 0 ? `${berubah} bagian kamu ubah. Tersimpan di perangkat ini dan ikut tercetak.` : 'Belum ada yang kamu ubah.'}</p>
          {berubah > 0 && (yakin
            ? <div className="aksi"><button className="tombol" onClick={() => { ganti({}); setYakin(false) }}>Ya, hapus {berubah} perubahan</button><button className="tombol" onClick={() => setYakin(false)}>Batal</button></div>
            : <button className="tombol kecil-tombol" onClick={() => setYakin(true)}>Hapus semua perubahanku</button>)}
        </div>
      )}

      <div className="tab" role="tablist" aria-label="Bagian modul" onKeyDown={tekan}>
        {urutan.map((t) => (
          <button key={t} ref={(el) => { tombol.current[t] = el }} role="tab" id={`tab-${t}`} aria-selected={t === tab} aria-controls="panel" tabIndex={t === tab ? 0 : -1} onClick={() => pilih(t)}>{TAB[t]}</button>
        ))}
      </div>
      <Penyunting value={{ asli: m.isi, ubahan, menyunting, ubah: (k, teks) => ganti(catat(m.isi, ubahan, k, teks)) }}>
      <div className="isi">
        <div role="tabpanel" id="panel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
          {tab === 'perencanaan' && <Perencanaan isi={isi} />}
          {tab === 'pelaksanaan' && <Pelaksanaan isi={isi} tampil={`/modul/${id}/versi/${m.versi}/tampil`} />}
          {tab === 'evaluasi' && <Evaluasi isi={isi} />}
          {tab === 'bahan' && <Bahan isi={isi} />}
        </div>
        <aside>
          <div className="kartu">
            <h2>Tentang modul</h2>
            <dl>
              <div><dt>Waktu</dt><dd>{isi.alokasi.pertemuan} pertemuan, masing-masing {isi.alokasi.menitPerPertemuan} menit</dd></div>
              {m.topik.length > 0 && <div><dt>Topik di peta kurikulum</dt>{m.topik.map((t) => <dd key={t.kode}><Link to={`/peta/${t.peta}`}>{t.judul}</Link></dd>)}</div>}
              <div><dt>Diajarkan oleh</dt><dd>{sebutanGuru(isi.mapel, isi.kelas)}</dd></div>
              <div><dt>Penulis</dt><dd>{m.penulis}</dd></div>
              <div><dt>Peninjau</dt><dd>{m.peninjau ?? 'Belum ada'}</dd></div>
              <div><dt>Acuan</dt>{m.acuan.map((a) => <dd key={a.id}>{a.judul}{a.digantikanOleh && ' (sudah diganti)'}</dd>)}</div>
              <div><dt>Lisensi</dt><dd>{isi.lisensi}</dd></div>
            </dl>
          </div>
          <div className="kartu">
            <h2>Riwayat versi</h2>
            <dl>
              {riwayat?.versi.map((v) => (
                <div key={v.versi}>
                  <dt>{tanggalIndonesia(v.tanggal)}</dt>
                  <dd><Link className="angka" to={`/modul/${id}/versi/${v.versi}`} aria-current={v.versi === m.versi ? 'page' : undefined}>Versi {v.versi}</Link><br />{v.catatan}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
      </Penyunting>
    </>
  )
}

function Perencanaan({ isi: { perencanaan: p, strategi: s } }: { isi: IsiModul }) {
  return (
    <>
      <section><h2>Tujuan pembelajaran <Tetap /></h2><ol>{p.tujuan.map((t) => <li key={t.id}>{t.teks}</li>)}</ol><h3>Capaian</h3><p>{p.capaian}</p>{p.karakteristikMateri && <><h3>Karakteristik materi <Tetap /></h3><p>{p.karakteristikMateri}</p></>}{p.lintasDisiplin && <><h3>Lintas disiplin</h3><p>{p.lintasDisiplin}</p></>}</section>
      {s && <section><h2>Strategi dan konteks</h2>{barisStrategi(s).map(([a, b]) => <Fragment key={a}><h3>{a}</h3><p>{b}</p>{a === 'Konteks lokal' && <UbahKonteks />}</Fragment>)}{s.riset.length > 0 && <><h3>Riset yang dipakai</h3><ul>{s.riset.map((r) => <li key={r.id}>{r.dipakaiUntuk}</li>)}</ul><p><Link to="/riset">Buka artikelnya di halaman Riset</Link></p></>}</section>}
      {p.miskonsepsi && <section><h2>Kekeliruan yang sering muncul <Tetap /></h2>{p.miskonsepsi.map((m) => <Fragment key={m.keliru}><h3>{m.keliru}</h3><p>{m.luruskan}</p></Fragment>)}</section>}
      <section><h2>Sebelum mulai</h2><h3>Yang sudah dikuasai murid</h3><Butir isi={p.prasyarat} /><h3>Asesmen awal</h3><Ubah berjudul k="perencanaan.asesmenAwal" label="Asesmen awal" bantuan="Satu butir per baris."><Butir isi={p.asesmenAwal} /></Ubah><h3>Alat dan bahan</h3><Ubah berjudul k="perencanaan.alatBahan" label="Alat dan bahan" bantuan="Satu butir per baris."><Butir isi={p.alatBahan} /></Ubah></section>
      <section>
        <h2>Kerangka pembelajaran</h2>
        <h3>Praktik pedagogis</h3><Ubah berjudul k="perencanaan.praktikPedagogis" label="Praktik pedagogis"><p>{p.praktikPedagogis}</p></Ubah>
        <h3>Kemitraan</h3><Ubah berjudul k="perencanaan.kemitraan" label="Kemitraan"><p>{p.kemitraan}</p></Ubah>
        <h3>Lingkungan belajar</h3><Ubah berjudul k="perencanaan.lingkungan" label="Lingkungan belajar"><p>{p.lingkungan}</p></Ubah>
        <h3>Teknologi</h3><Ubah berjudul k="perencanaan.teknologi" label="Teknologi"><p>{p.teknologi}</p></Ubah>
        <h3>Dimensi profil lulusan</h3><p>{p.dimensi.map((d) => DIMENSI[d]).join(', ')}</p>
        {p.topikKbc && <><h3>Topik Kurikulum Berbasis Cinta</h3><p>{p.topikKbc}</p></>}
      </section>
    </>
  )
}

/** Konteks lokal tampil sebagai satu kalimat, tetapi diubah per bagian. */
function UbahKonteks() {
  const letak = 'strategi.konteksLokal'
  return (
    <>
      <Ubah k={`${letak}.budaya`} label="Budaya atau konteks" />
      <Ubah k={`${letak}.kabupaten`} label="Kabupaten atau kota" />
      <Ubah k={`${letak}.provinsi`} label="Provinsi" />
      <Ubah k={`${letak}.kaitan`} label="Kaitannya dengan pelajaran" />
    </>
  )
}

/** Mengingatkan guru kalau jumlah menitnya tidak lagi sama dengan alokasi. */
function JumlahMenit({ langkah, menit }: { langkah: { menit: number }[]; menit: number }) {
  const jumlah = langkah.reduce((n, l) => n + l.menit, 0)
  return jumlah === menit ? null : <p role="status">Jumlahnya {jumlah} menit, sedangkan satu pertemuan {menit} menit.</p>
}

function Bahan({ isi }: { isi: IsiModul }) {
  return (
    <>
      {isi.bahanAjar.map((b, i) => (
        <section key={b.judul}>
          <h2>{namaBahan(b)}</h2>
          <IsiBahan b={b} isi={isi} teks={<Ubah k={`bahanAjar.${i}.isi`} label={`Isi ${b.judul}`}><p className="bebas">{b.isi}</p></Ubah>} />
          {b.kunci && <Ubah k={`bahanAjar.${i}.kunci`} label={`Kunci ${b.judul}`}><Kunci>{b.kunci}</Kunci></Ubah>}
        </section>
      ))}
      {gambarUntuk(isi).length > 0 && (
        <section>
          <h2>Gambar</h2>
          {gambarUntuk(isi).map((g) => <Gambar key={g.berkas} g={g} />)}
        </section>
      )}
    </>
  )
}

function Pelaksanaan({ isi, tampil }: { isi: IsiModul; tampil: string }) {
  return isi.pelaksanaan.map((p, i) => (
    <section key={i}>
      <h2>Pertemuan {i + 1}. <span className="dua">{p.judul}</span></h2>
      <Ubah k={`pelaksanaan.${i}.judul`} label={`Judul pertemuan ${i + 1}`} />
      <p><Link to={`${tampil}?pertemuan=${i + 1}`}>Tampilkan pertemuan {i + 1} di kelas</Link></p>
      <JumlahMenit langkah={p.langkah} menit={isi.alokasi.menitPerPertemuan} />
      <div className="langkah">
        {p.langkah.map((l, n) => (
          <div key={n}>
            <Ubah angka k={`pelaksanaan.${i}.langkah.${n}.menit`} label="Menit"><span className="kecil angka">{l.menit} menit</span></Ubah>
            <div>
              <h3 style={{ margin: 0 }}>{TAHAP[l.tahap]}</h3>
              {l.prinsip && <p className="kecil">{l.prinsip.map((x) => PRINSIP[x]).join(', ')}</p>}
              <Ubah k={`pelaksanaan.${i}.langkah.${n}.kegiatan`} label={`Kegiatan ${TAHAP[l.tahap].toLowerCase()}`}><p>{l.kegiatan}</p></Ubah>
              <Ubah k={`pelaksanaan.${i}.langkah.${n}.dibantu`} label="Untuk murid yang perlu bantuan">{l.dibantu && <p className="dua">Untuk murid yang perlu bantuan: {l.dibantu}</p>}</Ubah>
              <Ubah k={`pelaksanaan.${i}.langkah.${n}.menantang`} label="Untuk murid yang siap lebih">{l.menantang && <p className="dua">Untuk murid yang siap lebih: {l.menantang}</p>}</Ubah>
            </div>
          </div>
        ))}
      </div>
    </section>
  ))
}

function Evaluasi({ isi: { evaluasi: e } }: { isi: IsiModul }) {
  return (
    <>
      <section><h2>Selama pembelajaran</h2><Ubah berjudul k="evaluasi.formatif" label="Selama pembelajaran" bantuan="Satu butir per baris."><Butir isi={e.formatif} /></Ubah>{e.observasi && <><h3>Yang diamati</h3><Butir isi={e.observasi} /></>}</section>
      <section><h2>Soal</h2><DaftarSoal soal={e.soal} kunci />{e.ketuntasan && <><h3>Mengolah nilai</h3><p>{e.ketuntasan}</p></>}</section>
      <section>
        <h2>Rubrik <Tetap /></h2>
        <div className="gulir" tabIndex={0} role="region" aria-label="Rubrik">
          <table>
            <thead><tr><th scope="col">Kriteria</th><th scope="col">Perlu bantuan</th><th scope="col">Cukup</th><th scope="col">Mahir</th></tr></thead>
            <tbody>{e.rubrik.map((r) => <tr key={r.kriteria}><th scope="row">{r.kriteria}</th><td>{r.perluBantuan}</td><td>{r.cukup}</td><td>{r.mahir}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section><h2>Tindak lanjut</h2><h3>Remedial</h3><Ubah berjudul k="evaluasi.remedial" label="Remedial" bantuan="Satu butir per baris."><Butir isi={e.remedial} /></Ubah><h3>Pengayaan</h3><Ubah berjudul k="evaluasi.pengayaan" label="Pengayaan" bantuan="Satu butir per baris."><Butir isi={e.pengayaan} /></Ubah></section>
      <section><h2>Refleksi</h2><h3>Untuk guru</h3><Butir isi={e.refleksiGuru} /><h3>Untuk murid</h3><Butir isi={e.refleksiMurid} /></section>
    </>
  )
}
