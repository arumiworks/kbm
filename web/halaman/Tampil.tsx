import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { TAHAP } from '../../skema/daftar.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { terapkan } from '../../skema/sesuaikan.ts'
import { gambarUntuk, namaBahan } from '../../skema/susun.ts'
import { bahanDisebut, dibacakan, soalDisebut } from '../../skema/tampil.ts'
import { Butir, Keadaan, Memuat } from '../komponen/Dasar.tsx'
import { Gambar } from '../komponen/Gambar.tsx'
import { DaftarSoal, IsiBahan, Kunci } from '../komponen/Isi.tsx'
import { useApi } from '../data.ts'
import type { ModulLengkap } from '../data.ts'
import { useUbahan } from '../ubahan.ts'

const UKURAN = [0.7, 0.85, 1, 1.2, 1.45]
const bacaUkuran = () => {
  try {
    const n = Number(localStorage.getItem('tampil:ukuran') ?? 2)
    return UKURAN[n] ? n : 2
  } catch { return 2 }
}

export function Tampil() {
  const { id = '', versi = '' } = useParams()
  const { data: m, galat, lama, cobaLagi } = useApi<ModulLengkap>(`/modul/${encodeURIComponent(id)}/versi/${encodeURIComponent(versi)}`)
  const { ubahan } = useUbahan(id, m?.versi)
  useEffect(() => { document.title = m ? `Tampilan kelas: ${m.isi.judul} | Pusat Modul` : 'Tampilan kelas | Pusat Modul' }, [m])
  if (galat) return <main className="wadah"><Keadaan judul="Modul belum bisa ditampilkan" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan><p style={{ marginTop: 24 }}><Link to="/">Buka katalog modul</Link></p></main>
  if (!m) return <main className="wadah"><Memuat tampil={lama} /></main>
  return <Layar isi={terapkan(m.isi, ubahan)} kembali={`/modul/${id}/versi/${versi}`} />
}

/** Yang sedang terbuka ada di alamat, jadi halaman yang dimuat ulang kembali ke langkah yang sama. */
function Layar({ isi, kembali }: { isi: IsiModul; kembali: string }) {
  const [cari, setCari] = useSearchParams()
  const batas = (n: number, maks: number) => Math.min(Math.max(Math.trunc(n) || 0, 0), maks)
  const ke = batas(Number(cari.get('pertemuan')) - 1, isi.pelaksanaan.length - 1)
  const pertemuan = isi.pelaksanaan[ke]!
  const nomor = batas(Number(cari.get('langkah')), pertemuan.langkah.length)
  const langkah = pertemuan.langkah[nomor - 1]
  const buka = cari.get('buka')
  const pindah = (p: number, l: number, b?: string) =>
    setCari({ pertemuan: String(p + 1), langkah: String(l), ...(b && { buka: b }) }, { replace: true })

  const [ukuran, setUkuran] = useState(bacaUkuran)
  const ubahUkuran = (n: number) => {
    setUkuran(n)
    try { localStorage.setItem('tampil:ukuran', String(n)) } catch { /* Ukuran tetap berubah, hanya tidak diingat. */ }
  }

  const isian = useRef<HTMLDivElement>(null)
  const bukaTadi = useRef(buka)
  useEffect(() => {
    if (isian.current) isian.current.scrollTop = 0
    if (bukaTadi.current !== buka) isian.current?.focus({ preventScroll: true })
    bukaTadi.current = buka
  }, [ke, nomor, buka])

  // Panah dan Page Up atau Page Down, yaitu tombol yang dikirim alat pengganti halaman.
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (buka) { if (e.key === 'Escape') pindah(ke, nomor); return }
      const geser = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]
      if (!geser || nomor + geser < 0 || nomor + geser > pertemuan.langkah.length) return
      e.preventDefault()
      pindah(ke, nomor + geser)
    }
    addEventListener('keydown', tekan)
    return () => removeEventListener('keydown', tekan)
  })
  useLayarMenyala()

  return (
    <div className="tampil" style={{ '--skala': UKURAN[ukuran] } as CSSProperties}>
      <header>
        <p>{isi.judul}. <span className="dua">Pertemuan {ke + 1}</span></p>
        <div className="alat">
          <button className="tombol" aria-label="Perkecil tulisan" disabled={ukuran === 0} onClick={() => ubahUkuran(ukuran - 1)}>A−</button>
          <button className="tombol" aria-label="Perbesar tulisan" disabled={ukuran === UKURAN.length - 1} onClick={() => ubahUkuran(ukuran + 1)}>A+</button>
          <LayarPenuh />
          <Link className="tombol" to={kembali}>Selesai</Link>
        </div>
      </header>
      <main className="layar" ref={isian} tabIndex={-1}>
        {buka ? <Terbuka key={buka} isi={isi} buka={buka} pilih={(b) => pindah(ke, nomor, b)} />
          : langkah ? <Langkah isi={isi} langkah={langkah} pilih={(b) => pindah(ke, nomor, b)} />
          : <Sampul isi={isi} ke={ke} pilih={(p) => pindah(p, 0)} mulai={(l) => pindah(ke, l)} />}
      </main>
      <footer>
        {buka ? <button className="tombol utama" onClick={() => pindah(ke, nomor)}>{langkah ? 'Kembali ke langkah' : 'Kembali ke awal'}</button> : <>
          <button className="tombol" disabled={nomor === 0} onClick={() => pindah(ke, nomor - 1)}>Sebelumnya</button>
          {nomor < pertemuan.langkah.length
            ? <button className="tombol utama" onClick={() => pindah(ke, nomor + 1)}>{nomor === 0 ? 'Mulai' : 'Berikutnya'}</button>
            : ke + 1 < isi.pelaksanaan.length
              ? <button className="tombol" onClick={() => pindah(ke + 1, 0)}>Pertemuan {ke + 2}</button>
              : null}
        </>}
        <p className="angka" role="status">{langkah ? `Langkah ${nomor} dari ${pertemuan.langkah.length}` : `${pertemuan.langkah.length} langkah`}</p>
        {/* Satu pengatur waktu untuk setiap langkah. Tetap berjalan saat bahan dibuka. */}
        {pertemuan.langkah.map((l, i) => <Waktu key={`${ke}.${i}`} menit={l.menit} tampil={i === nomor - 1} />)}
        {buka !== 'daftar' && <button className="tombol semua" onClick={() => pindah(ke, nomor, 'daftar')}>Semua bahan</button>}
      </footer>
    </div>
  )
}

function Sampul({ isi, ke, pilih, mulai }: { isi: IsiModul; ke: number; pilih: (p: number) => void; mulai: (l: number) => void }) {
  const p = isi.pelaksanaan[ke]!
  return (
    <>
      <h1>{p.judul}</h1>
      <ol className="urutan">
        {p.langkah.map((l, i) => <li key={i}><button onClick={() => mulai(i + 1)}><span>{TAHAP[l.tahap]}</span><span className="angka dua">{l.menit} menit</span></button></li>)}
      </ol>
      {isi.pelaksanaan.length > 1 && (
        <nav className="lompat" aria-label="Pilih pertemuan">
          {isi.pelaksanaan.map((_, i) => <button key={i} className="tombol" aria-current={i === ke ? 'true' : undefined} onClick={() => pilih(i)}>Pertemuan {i + 1}</button>)}
        </nav>
      )}
    </>
  )
}

/** Catatan untuk murid yang perlu bantuan atau siap lebih sengaja tidak ditampilkan di depan kelas. */
function Langkah({ isi, langkah: l, pilih }: { isi: IsiModul; langkah: IsiModul['pelaksanaan'][number]['langkah'][number]; pilih: (b: string) => void }) {
  const soal = soalDisebut(isi, l.kegiatan)
  const bahan = bahanDisebut(isi, l.kegiatan)
  return (
    <>
      <h1 className="dua">{TAHAP[l.tahap]}</h1>
      <p className="kegiatan">{l.kegiatan}</p>
      {(bahan.length > 0 || soal.length > 0 || l.tahap === 'merefleksi') && (
        <div className="lompat">
          {bahan.map((i) => <button key={i} className="tombol" onClick={() => pilih(`bahan-${i + 1}`)}>{namaBahan(isi.bahanAjar[i]!)}</button>)}
          {soal.length > 0 && <button className="tombol" onClick={() => pilih(`soal-${soal.join('-')}`)}>Soal nomor {soal.join(', ')}</button>}
          {l.tahap === 'merefleksi' && <button className="tombol" onClick={() => pilih('refleksi')}>Pertanyaan refleksi</button>}
        </div>
      )}
    </>
  )
}

function Terbuka({ isi, buka, pilih }: { isi: IsiModul; buka: string; pilih: (b: string) => void }) {
  const [kunci, setKunci] = useState(false)
  const [teks, setTeks] = useState(false)
  const [jenis, ...angka] = buka.split('-')
  const tombolKunci = <button className="tombol" aria-pressed={kunci} onClick={() => setKunci(!kunci)}>{kunci ? 'Tutup kunci' : 'Tampilkan kunci'}</button>
  const b = jenis === 'bahan' ? isi.bahanAjar[Number(angka[0]) - 1] : undefined
  if (b) {
    const bergambar = gambarUntuk(isi, b.judul).length > 0 && !b.panel
    const tertutup = dibacakan(b) && !teks
    return (
      <>
        <h1>{namaBahan(b)}</h1>
        {tertutup
          ? <><p className="kegiatan">Teks ini dibacakan guru, jadi isinya ditutup dulu.</p><div className="lompat"><button className="tombol" onClick={() => setTeks(true)}>Tampilkan teks</button></div></>
          : <div className={bergambar ? 'bahan bergambar' : 'bahan'}><IsiBahan b={b} isi={isi} teks={<p className="bebas">{b.isi}</p>} /></div>}
        {b.kunci && <div className="lompat">{tombolKunci}</div>}
        {b.kunci && kunci && <Kunci>{b.kunci}</Kunci>}
      </>
    )
  }
  if (jenis === 'soal') {
    const dipilih = isi.evaluasi.soal.map((s, i) => ({ s, no: i + 1 })).filter(({ no }) => angka.length === 0 || angka.includes(String(no)))
    return <><h1>Soal</h1><div className="bahan"><DaftarSoal soal={dipilih.map((d) => d.s)} nomor={dipilih.map((d) => d.no)} kunci={kunci} ringkas /></div><div className="lompat">{tombolKunci}</div></>
  }
  if (jenis === 'refleksi') return <><h1>Pertanyaan refleksi</h1><div className="bahan"><Butir isi={isi.evaluasi.refleksiMurid} /></div></>
  if (jenis === 'gambar') return <><h1>Gambar</h1><div className="bahan">{gambarUntuk(isi).map((g) => <Gambar key={g.berkas} g={g} />)}</div></>
  return (
    <>
      <h1>Semua bahan</h1>
      <div className="lompat tegak">
        {isi.bahanAjar.map((x, i) => <button key={x.judul} className="tombol" onClick={() => pilih(`bahan-${i + 1}`)}>{namaBahan(x)}</button>)}
        {gambarUntuk(isi).length > 0 && <button className="tombol" onClick={() => pilih('gambar')}>Gambar</button>}
        <button className="tombol" onClick={() => pilih('soal')}>Semua soal</button>
        <button className="tombol" onClick={() => pilih('refleksi')}>Pertanyaan refleksi</button>
      </div>
    </>
  )
}

/** Sisa waktu dihitung dari jam, bukan dari banyaknya detak, supaya tetap tepat saat layar sempat tidur. */
function Waktu({ menit, tampil }: { menit: number; tampil: boolean }) {
  const [sisa, setSisa] = useState(menit * 60)
  const [akhir, setAkhir] = useState<number>()
  useEffect(() => {
    if (!akhir) return
    const hitung = () => {
      const s = Math.max(0, Math.ceil((akhir - Date.now()) / 1000))
      setSisa(s)
      if (s === 0) setAkhir(undefined)
    }
    const t = setInterval(hitung, 250)
    return () => clearInterval(t)
  }, [akhir])
  if (!tampil) return null
  const habis = sisa === 0
  const tambah = (d: number) => { setSisa(sisa + d); if (akhir) setAkhir(akhir + d * 1000) }
  return (
    <div className={habis ? 'waktu habis' : 'waktu'} role="group" aria-label="Pengatur waktu">
      <span className="angka" role="timer">{Math.floor(sisa / 60)}.{String(sisa % 60).padStart(2, '0')}</span>
      <span role="status" className={habis ? undefined : 'sr'}>{habis ? 'Waktu habis' : ''}</span>
      {!habis && <button className="tombol" onClick={() => setAkhir(akhir ? undefined : Date.now() + sisa * 1000)}>{akhir ? 'Jeda' : 'Mulai waktu'}</button>}
      <button className="tombol" aria-label="Tambah 1 menit" onClick={() => tambah(60)}>+1</button>
      {(habis || (!akhir && sisa !== menit * 60)) && <button className="tombol" onClick={() => setSisa(menit * 60)}>Ulangi</button>}
    </div>
  )
}

function LayarPenuh() {
  const [penuh, setPenuh] = useState(false)
  useEffect(() => {
    const ganti = () => setPenuh(!!document.fullscreenElement)
    ganti()
    document.addEventListener('fullscreenchange', ganti)
    return () => {
      document.removeEventListener('fullscreenchange', ganti)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [])
  if (!document.fullscreenEnabled) return null
  return <button className="tombol" onClick={() => void (penuh ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>{penuh ? 'Keluar layar penuh' : 'Layar penuh'}</button>
}

/** Mencegah layar tidur selama tampilan terbuka, kalau browsernya bisa. */
function useLayarMenyala() {
  useEffect(() => {
    let kunci: WakeLockSentinel | undefined
    let selesai = false
    const minta = async () => {
      if (document.visibilityState !== 'visible' || !navigator.wakeLock) return
      try {
        const k = await navigator.wakeLock.request('screen')
        if (selesai) await k.release()
        else kunci = k
      } catch { /* Ditolak saat baterai hemat. Layar mengikuti pengaturan perangkat. */ }
    }
    void minta()
    document.addEventListener('visibilitychange', minta)
    return () => {
      selesai = true
      document.removeEventListener('visibilitychange', minta)
      void kunci?.release()
    }
  }, [])
}
