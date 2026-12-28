import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cariRiset, tulisCalon } from '../skrip/cari-riset.ts'
import { intiDari } from '../skema/modul.ts'
import { catat, terapkan } from '../skema/sesuaikan.ts'
import { bacaIsi } from '../skrip/isi.ts'
import { kirimBahan } from '../skrip/kirim-bahan.ts'
import { buatSql } from '../skrip/sql.ts'
import { bandingkan, kataTerpakai } from '../skema/ucapan.ts'
import { pdfModul } from '../skrip/lihat-pdf.ts'
import { susunPdf, teksBebas } from '../web/pdf/dokumen.ts'
import { FORMAT, KERTAS } from '../skema/format.ts'
import type { KodeFormat, KodeKertas } from '../skema/format.ts'
import { susunDaftar } from '../skrip/visual-daftar.ts'
import { pasangVisual } from '../skrip/visual-pasang.ts'
import { bacaVisual, svgTidakAman } from '../skrip/visual.ts'

let akar: string
beforeEach(() => {
  akar = mkdtempSync(join(tmpdir(), 'isi-'))
  cpSync('isi', join(akar, 'isi'), { recursive: true })
  cpSync('visual', join(akar, 'visual'), { recursive: true })
})
afterEach(() => rmSync(akar, { recursive: true, force: true }))

const MAT = 'isi/modul/mat-b-4-pecahan-senilai'
const ubah = (berkas: string, fn: (d: any) => void, tujuan = berkas) => {
  const d = JSON.parse(readFileSync(join(akar, berkas), 'utf8'))
  fn(d)
  writeFileSync(join(akar, tujuan), JSON.stringify(d, null, 2))
}
/** Menyisakan satu modul, supaya uji tidak bergantung pada banyaknya isi. */
const hanyaSatuModul = () => {
  for (const m of readdirSync(join(akar, 'isi/modul'))) if (m !== 'mat-b-4-pecahan-senilai') rmSync(join(akar, 'isi/modul', m), { recursive: true })
  for (const u of readdirSync(join(akar, 'isi/ujian'))) if (u !== 'mat-b-4-ulangan-pecahan.json') rmSync(join(akar, 'isi/ujian', u))
}
const baca = () => bacaIsi(join(akar, 'isi'))
const tambahVersi = (versi: string) =>
  ubah(`${MAT}/modul.json`, (m) => m.perubahan.unshift({ versi, tanggal: '2026-12-26', catatan: 'Uji coba.', penulis: 'Uji', peninjau: null }))

describe('pemeriksaan isi', () => {
  it('menolak jumlah menit yang tidak cocok', () => {
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.pelaksanaan[0].langkah[0].menit = 99))
    expect(baca).toThrow(/Jumlah menit/)
  })
  it('menolak tujuan tanpa soal', () => {
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.evaluasi.soal = m.evaluasi.soal.filter((s: any) => s.tujuan !== 'T1')))
    expect(baca).toThrow(/T1 belum punya soal/)
  })
  it('menolak status terbit tanpa peninjau', () => {
    ubah(`${MAT}/modul.json`, (m) => (m.status = 'terbit'))
    expect(baca).toThrow(/peninjau/)
  })
  it('menolak acuan yang sudah diganti pada modul terbit', () => {
    ubah(`${MAT}/modul.json`, (m) => ((m.status = 'terbit'), (m.perubahan[0].peninjau = 'Guru Uji')))
    ubah('isi/acuan/acuan.json', (a) => (a.find((x: any) => x.id === 'cp-046-2025').digantikanOleh = 'cp-agama-020-2026'))
    expect(baca).toThrow(/perlu_ditinjau/)
  })
  it('menolak topik yang tidak ada atau untuk kelas lain', () => {
    ubah(`${MAT}/modul.json`, (m) => (m.topik = ['SIGRAK-SD-2026-R1-MTK-K4-99']))
    expect(baca).toThrow(/tidak ada di isi\/peta/)
    ubah(`${MAT}/modul.json`, (m) => (m.topik = ['SIGRAK-SD-2026-R1-MTK-K5-01']))
    expect(baca).toThrow(/untuk mat kelas 5/)
  })
  it('menolak capaian yang bukan kutipan naskah resmi', () => {
    const cp = 'CP-UMUM-SD-BSKAP-046-2025-MTK-B-01'
    ubah(`${MAT}/versi/1.0.0.json`, (m) => ((m.perencanaan.kodeCapaian = [cp]), (m.perencanaan.capaian = 'Mengenal pecahan senilai lewat gambar')))
    expect(baca).toThrow(/bukan kutipan/)
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.perencanaan.capaian = 'Mengenal dan dapat menerapkan pecahan senilai, memiliki intuisi pecahan dan desimal, serta dapat menentukan pecahan sebagai desimal dan persen.'))
    expect(baca).not.toThrow()
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.perencanaan.kodeCapaian = [cp.replace('-B-', '-C-')]))
    expect(baca).toThrow(/bukan milik topik/)
  })
  it('menolak modul terbit yang belum mengutip CP', () => {
    ubah(`${MAT}/modul.json`, (m) => ((m.status = 'terbit'), (m.perubahan[0].peninjau = 'Guru Uji')))
    ubah(`${MAT}/versi/2.0.0.json`, (m) => delete m.perencanaan.kodeCapaian)
    expect(baca).toThrow(/harus mengutip CP resmi/)
  })
  it('menolak jam peta yang berbeda dari struktur kurikulum dan topik tanpa CP', () => {
    ubah('isi/peta/mtk-dasar.json', (p) => ((p.topik[0].jp += 1), delete p.topik[1].cp))
    expect(baca).toThrow(/berjumlah 145, padahal struktur kurikulum menulis 144[\s\S]*belum tertaut ke CP|belum tertaut ke CP[\s\S]*berjumlah 145/)
  })
  it('meminta angka pertama naik saat tujuan berubah', () => {
    const ganti = (m: any) => (m.perencanaan.tujuan[0].teks = 'Tujuan yang baru sama sekali.')
    ubah(`${MAT}/versi/1.0.0.json`, ganti, `${MAT}/versi/1.1.0.json`)
    tambahVersi('1.1.0')
    expect(baca).toThrow(/angka pertama harus naik/)
  })
})

describe('inti tetap dan ruang guru', () => {
  const ID = 'mat-b-4-bangun-datar', PROYEK = `isi/modul/${ID}-proyek`
  it('menolak pendekatan yang mengubah inti', () => {
    ubah(`${PROYEK}/versi/1.0.0.json`, (m) => (m.perencanaan.tujuan[0].teks = 'Murid menghias taman.'))
    ubah(`${PROYEK}/modul.json`, (m) => (m.varian.nama = 'Permainan'))
    expect(baca).toThrow(/tujuan di versi 1\.0\.0 berbeda dari isi\/inti[\s\S]*nama pendekatan "Permainan" sudah dipakai/)
  })
  it('hanya mencocokkan versi terakhir, supaya versi lama tetap utuh saat inti diperbarui', () => {
    for (const s of ['', '-permainan', '-proyek']) {
      const f = `isi/modul/${ID}${s}`
      ubah(`${f}/versi/1.0.0.json`, (m) => (m.evaluasi.rubrik[0].cukup = 'Cukup versi baru'), `${f}/versi/1.1.0.json`)
      ubah(`${f}/modul.json`, (m) => m.perubahan.unshift({ versi: '1.1.0', tanggal: '2026-12-26', catatan: 'Uji coba.', penulis: 'Uji', peninjau: null }))
    }
    expect(baca).toThrow(/rubrik di versi 1\.1\.0/)
    ubah(`isi/inti/${ID}.json`, (m) => (m.rubrik[0].cukup = 'Cukup versi baru'))
    expect(baca).not.toThrow()
  })
  it('hanya menerapkan bagian yang terbuka', () => {
    const asli = baca().modul.find((m) => m.meta.id === ID)!.versi[0]!.isi
    const hasil = terapkan(asli, {
      'perencanaan.alatBahan': ' Tali \n\nTali\nKardus ', 'pelaksanaan.0.langkah.0.menit': '12', 'pelaksanaan.0.langkah.1.menit': 'lama', 'pelaksanaan.0.langkah.1.dibantu': '',
      'pelaksanaan.0.langkah.0.kegiatan': '  ', 'bahanAjar.0.isi': 'Materi diganti', 'bahanAjar.1.isi': 'LKPD baru', 'evaluasi.soal': 'x', 'perencanaan.tujuan': 'x', '__proto__.x': 'x', 'pelaksanaan.99.judul': 'x',
    })
    expect(hasil.perencanaan.alatBahan).toEqual(['Tali', 'Kardus'])
    expect(hasil.pelaksanaan[0]!.langkah.map((l) => l.menit)).toEqual([12, ...asli.pelaksanaan[0]!.langkah.slice(1).map((l) => l.menit)])
    expect(hasil.pelaksanaan[0]!.langkah[1]!.dibantu).toBeUndefined()
    expect(hasil.pelaksanaan[0]!.langkah[0]!.kegiatan).toBe(asli.pelaksanaan[0]!.langkah[0]!.kegiatan)
    expect(hasil.bahanAjar[0]).toEqual(asli.bahanAjar[0])
    expect(hasil.bahanAjar[1]!.isi).toBe('LKPD baru')
    expect(intiDari(hasil)).toEqual(intiDari(asli))
    expect(hasil.evaluasi.soal).toEqual(asli.evaluasi.soal)
    expect(asli.perencanaan.alatBahan).not.toContain('Tali')
    expect(catat(asli, { 'perencanaan.kemitraan': 'x' }, 'perencanaan.kemitraan', asli.perencanaan.kemitraan)).toEqual({})
  })
})

describe('gambar', () => {
  it('menolak SVG berskrip dan berkas yang salah jenis', () => {
    writeFileSync(join(akar, 'isi/bahan/jahat.svg'), '<svg onload="x()"></svg>')
    writeFileSync(join(akar, 'isi/bahan/palsu.webp'), 'bukan gambar')
    expect(baca).toThrow(/tidak boleh berisi skrip[\s\S]*bukan webp/)
  })
  it('hanya mengirim gambar yang belum ada di B2', async () => {
    const lama = readdirSync(join(akar, 'isi/bahan')).filter((n) => !n.startsWith('.')).map((n) => `<Key>${n}</Key>`).join('')
    writeFileSync(join(akar, 'isi/bahan/baru.svg'), '<svg></svg>')
    const minta: string[] = []
    const palsu = (async (r: Request) => {
      minta.push(`${r.method} ${new URL(r.url).pathname}${new URL(r.url).search}`)
      if (r.method === 'PUT') return new Response()
      return new Response(r.url.includes('continuation') ? lama : '<Key>lain.svg</Key><NextContinuationToken>a=</NextContinuationToken>')
    }) as typeof fetch
    const k = { endpoint: 'https://s3.us-west-004.backblazeb2.com/', bucket: 'uji', keyId: 'a', appKey: 'b' }
    expect(await kirimBahan(join(akar, 'isi/bahan'), k, palsu)).toEqual(['baru.svg'])
    expect(minta).toEqual(['GET /uji?list-type=2', 'GET /uji?list-type=2&continuation-token=a%3D', 'PUT /uji/baru.svg'])
    await expect(kirimBahan(join(akar, 'isi/bahan'), k, (async () => new Response('AccessDenied', { status: 403 })) as typeof fetch)).rejects.toThrow(/403/)
  })
})

describe('soal ujian', () => {
  const paket = {
    id: 'mat-b-4-pecahan', judul: 'Ulangan pecahan', jenis: 'harian', mapel: 'mat', jenjang: ['sd', 'mi'], kelas: 4, menit: 40,
    status: 'draf', penulis: 'Uji', peninjau: null, modul: ['mat-b-4-pecahan-senilai'],
    soal: [{ bentuk: 'pilihan-ganda', tujuan: 'Menentukan pecahan senilai', pertanyaan: 'RAHASIA-UJIAN 1/2 senilai dengan', skor: 1, pilihan: { A: '2/4', B: '2/3', C: '3/5' }, kunci: 'A' }],
  }
  const tulis = (u: object) => writeFileSync(join(akar, 'isi/ujian/mat-b-4-pecahan.json'), JSON.stringify(u))

  it('menahan draf, dan mengirim yang sudah bukan draf', () => {
    tulis(paket)
    expect(buatSql(baca()).join()).not.toContain('RAHASIA-UJIAN')
    tulis({ ...paket, status: 'contoh' })
    expect(buatSql(baca()).join()).toContain('RAHASIA-UJIAN')
  })
  it('menolak kunci di luar pilihan dan paket siap tanpa peninjau', () => {
    tulis({ ...paket, status: 'siap', soal: [{ ...paket.soal[0], kunci: 'E' }] })
    expect(baca).toThrow(/Kunci E tidak ada/)
    expect(baca).toThrow(/peninjau/)
  })
  it('menolak rujukan yang kosong, bertumpuk, di luar nomor, atau gambarnya hilang', () => {
    const r = { judul: 'Bacaan uji', dari: 1, sampai: 1, isi: 'Teks bacaan.' }
    tulis({ ...paket, rujukan: [r] })
    expect(baca).not.toThrow()
    tulis({ ...paket, rujukan: [r, { ...r, isi: undefined }] })
    expect(baca).toThrow(/bertumpuk/)
    expect(baca).toThrow(/Isi dengan teks/)
    tulis({ ...paket, rujukan: [{ ...r, sampai: 2 }] })
    expect(baca).toThrow(/paling besar 1/)
    tulis({ ...paket, rujukan: [{ ...r, gambar: { berkas: 'tidak-ada.svg', alt: 'Uji', sumber: 'Uji', lisensi: 'CC0' } }] })
    expect(baca).toThrow(/tidak-ada\.svg tidak ada/)
  })
})

describe('riset dan strategi', () => {
  const ARTIKEL = 'isi/riset/artikel/etnomatematika-tenun-troso-2026.json'
  const TENUN = 'isi/modul/informatika-d-7-pola-tenun/versi/1.0.0.json'
  it('menolak artikel lama, DOI ganda, dan bukti kuat dari abstrak', () => {
    ubah(ARTIKEL, (r) => (r.terbit = '2024-12-24'))
    ubah('isi/riset/artikel/komik-digital-purworejo-2026.json', (r) => ((r.kekuatan = 'kuat'), (r.doi = '10.24114/JT.v14i1.68206')))
    expect(baca).toThrow(/dua tahun/)
    expect(baca).toThrow(/naskah lengkap/)
    ubah('isi/riset/artikel/komik-digital-purworejo-2026.json', (r) => (r.kekuatan = 'awal'))
    expect(baca).toThrow(/DOI ini sudah dicatat/)
  })
  it('meminta cadangan papan, konteks lokal, panel komik, dan riset yang ada', () => {
    ubah(TENUN, (m) => {
      delete m.strategi.ifp.cadangan
      delete m.strategi.konteksLokal
      delete m.bahanAjar[0].panel
      m.strategi.riset[0].id = 'tidak-ada'
    })
    expect(baca).toThrow(/cadangan[\s\S]*konteks lokal|konteks lokal[\s\S]*cadangan/)
    expect(baca).toThrow(/Panel wajib/)
  })
})

describe('pencarian riset', () => {
  it('menyaring tahun, kata wajib, dan DOI yang sudah ada, lalu menjinakkan judul', async () => {
    const jawab = (async (u: string) => {
      const doaj = String(u).includes('doaj.org')
      return Response.json(doaj ? { results: [] } : { message: { items: [
        { DOI: '10.1/BARU', title: ['Etnomatematika @orang [klik](x) #1'], 'container-title': ['Jurnal A'], published: { 'date-parts': [[2026, 3, 2]] } },
        { DOI: '10.1/ada', title: ['Etnomatematika lama'], 'container-title': ['Jurnal A'], published: { 'date-parts': [[2026]] } },
        { DOI: '10.1/tua', title: ['Etnomatematika tua'], 'container-title': ['Jurnal A'], published: { 'date-parts': [[2023]] } },
        { DOI: '10.1/lain', title: ['Tidak berkaitan'], 'container-title': ['Jurnal A'], published: { 'date-parts': [[2026]] } },
      ] } })
    }) as typeof fetch
    const hasil = await cariRiset([{ tema: 'etnomatematika', kueri: 'x', wajib: ['etnomatematika'] }], new Set(['10.1/ada']), '2026-12-25', jawab, 0)
    expect(hasil.calon.map((c) => c.doi)).toEqual(['10.1/baru'])
    const teks = tulisCalon(hasil, '2026-12-25')
    expect(teks).not.toMatch(/@orang|\[klik\]|#1/)
    expect(teks).toContain('https://doi.org/10.1/baru')
  })
  it('melaporkan sumber yang gagal dan berhenti kalau semuanya gagal', async () => {
    const mati = (async () => new Response('', { status: 500 })) as typeof fetch
    await expect(cariRiset([{ tema: 'stem', kueri: 'x', wajib: ['stem'] }], new Set(), '2026-12-25', mati, 0)).rejects.toThrow(/Semua sumber gagal/)
  })
})

describe('agent visual', () => {
  const TIGA = 'gerak-tangan-tiga-wadah'
  const bacaV = () => bacaVisual(join(akar, 'visual'), baca().modul)
  const kirim = async (id: string, nama: string, lebar = 1200, tinggi = 800, warna = '#c2410c') => {
    mkdirSync(join(akar, 'visual/hasil', id), { recursive: true })
    writeFileSync(join(akar, 'visual/hasil', id, nama), await sharp({ create: { width: lebar, height: tinggi, channels: 3, background: warna } }).png().toBuffer())
  }
  const status = (id: string) => bacaV().tugas.find((t) => t.tugas.id === id)!.status

  it('menyusun frame menjadi animasi dan memasangnya di bahan yang dituju', async () => {
    for (const [i, w] of ['#ff0000', '#00ff00', '#0000ff', '#ffffff'].entries()) await kirim(TIGA, `frame-0${i + 1}.png`, 1200, 800, w)
    expect(status(TIGA)).toBe('terkirim')
    expect(await pasangVisual(akar, TIGA)).toEqual([`${TIGA}.webp`, `${TIGA}-gerak.webp`])
    const m = await sharp(readFileSync(join(akar, 'isi/bahan', `${TIGA}-gerak.webp`)), { animated: true }).metadata()
    expect([m.pages, m.width, m.pageHeight, m.delay]).toEqual([4, 800, 533, [1200, 1200, 1200, 2500]])
    const g = baca().modul.find((x) => x.meta.id === 'ipa-d-7-suhu')!.versi[0]!.isi.gambar
    expect(g).toHaveLength(1)
    expect(g[0]).toMatchObject({ untuk: { bahan: 'LKPD 1: Rasa dan angka' }, tugas: TIGA, gerak: `${TIGA}-gerak.webp` })
    expect(status(TIGA)).toBe('terpasang')
    // Hasil yang diganti mendapat nama baru, dan tidak menggandakan gambar di modul.
    await kirim(TIGA, 'frame-04.png', 1200, 800, '#000000')
    expect(await pasangVisual(akar, TIGA)).toEqual([`${TIGA}-2.webp`, `${TIGA}-2-gerak.webp`])
    expect(baca().modul.find((x) => x.meta.id === 'ipa-d-7-suhu')!.versi[0]!.isi.gambar).toHaveLength(1)
  }, 20_000)
  it('menahan komik sampai lembar acuannya ada, lalu memasang ke panelnya', async () => {
    expect(status('komik-tenun-panel-2')).toBe('menunggu')
    await kirim('tokoh-ning-bu-sri', 'unduhan (3).png', 1600, 900)
    expect(status('komik-tenun-panel-2')).toBe('siap')
    await expect(pasangVisual(akar, 'tokoh-ning-bu-sri')).rejects.toThrow(/hanya gambar acuan/)
    await kirim('komik-tenun-panel-2', 'gambar.png', 1200, 900)
    await pasangVisual(akar, 'komik-tenun-panel-2')
    expect(baca().modul.find((x) => x.meta.id === 'informatika-d-7-pola-tenun')!.versi[0]!.isi.gambar.at(-1)!.untuk).toEqual({ bahan: 'Benang yang tertukar', panel: 2 })
  })
  it('menolak rasio salah, frame kurang, folder asing, dan modul yang sudah terbit', async () => {
    await kirim('wudu-hemat-air', 'gambar.png', 800, 800)
    await expect(pasangVisual(akar, 'wudu-hemat-air')).rejects.toThrow(/berbanding/)
    await kirim('wudu-hemat-air', 'gambar.png')
    ubah('isi/modul/fikih-d-7-wudu/modul.json', (m) => ((m.status = 'terbit'), (m.topik = []), (m.perubahan[0].peninjau = 'Guru Uji')))
    await expect(pasangVisual(akar, 'wudu-hemat-air')).rejects.toThrow(/modul:naik/)
    await kirim(TIGA, 'frame-01.png')
    await kirim('tugas-hantu', 'gambar.png')
    writeFileSync(join(akar, 'visual/hasil/wudu-hemat-air/gambar.png'), 'bukan gambar')
    const salah = bacaV().salah.join('\n')
    expect(salah).toMatch(/kirim 4 frame/)
    expect(salah).toMatch(/tidak ada tugas dengan id ini/)
    expect(salah).toMatch(/pakai PNG/)
  })
  it('menolak SVG yang memuat skrip atau berkas luar', () => {
    for (const buruk of ['<script>', '<a href="https://x.y">', "<image href='data:x'/>", '<style>@import "x"</style>', '<rect fill="url(http://x)"/>', '<g onclick="x"/>'])
      expect(svgTidakAman(`<svg>${buruk}</svg>`), buruk).toBeTruthy()
    for (const baik of ['<use href="#a"/>', '<rect fill="url(#a)"/>', '<rect fill="url(\'#a\')"/>', '<style>@keyframes a{}</style>'])
      expect(svgTidakAman(`<svg>${baik}</svg>`), baik).toBeUndefined()
  })
  it('menulis prompt yang lengkap untuk setiap tugas', () => {
    const { gaya, tugas, salah } = bacaV()
    expect(salah).toEqual([])
    const teks = susunDaftar(tugas.map((t) => t.tugas), gaya)
    expect(teks.match(/^TASK$/gm)).toHaveLength(tugas.length)
    expect(teks).toContain('Attach as reference image')
    expect(teks).toContain('Ning: Indonesian girl')
  })
})

describe('sinkronisasi ke D1', () => {
  const siapkan = () => {
    const db = new DatabaseSync(':memory:')
    db.exec('PRAGMA foreign_keys = ON;' + readdirSync('migrasi').sort().map((m) => readFileSync(`migrasi/${m}`, 'utf8')).join(''))
    return db
  }
  const kirim = (db: DatabaseSync) => buatSql(baca()).forEach((s) => db.exec(s))

  it('menjaga setiap perintah di bawah batas 100 KB dan membuang peta yang hilang', () => {
    const db = siapkan()
    kirim(db)
    expect(Math.max(...buatSql(baca()).map((s) => Buffer.byteLength(s)))).toBeLessThan(100_000)
    rmSync(join(akar, 'isi/peta/bjw-dasar.json'))
    kirim(db)
    expect(db.prepare("SELECT count(*) n FROM peta WHERE kode = 'BJW'").get()).toEqual({ n: 0 })
    expect(db.prepare('SELECT count(*) n FROM modul_topik').get()).toEqual({ n: baca().modul.reduce((n, m) => n + m.meta.topik.length, 0) })
  })

  it('bisa diulang, menahan versi yang belum dipilih, dan membuang yang hilang', () => {
    const db = siapkan()
    kirim(db)
    ubah(`${MAT}/versi/2.0.0.json`, (m) => (m.evaluasi.pengayaan = ["Tantangan dengan tanda ' petik."]), `${MAT}/versi/2.1.0.json`)
    tambahVersi('2.1.0')
    kirim(db)
    const versi = () => db.prepare('SELECT versi FROM modul_versi WHERE modul_id = ? ORDER BY versi').all('mat-b-4-pecahan-senilai').map((b) => b.versi)
    expect(versi()).toEqual(['1.0.0', '2.0.0'])
    ubah(`${MAT}/modul.json`, (m) => (m.versiTerbit = '2.1.0'))
    const wudu = join(akar, 'isi/modul/fikih-d-7-wudu')
    hanyaSatuModul()
    cpSync('isi/modul/fikih-d-7-wudu', wudu, { recursive: true })
    rmSync(join(akar, 'isi/riset/artikel/etnomatematika-tenun-troso-2026.json'))
    ubah('isi/modul/fikih-d-7-wudu/modul.json', (m) => (m.status = 'draf'))
    kirim(db)
    expect(versi()).toEqual(['1.0.0', '2.0.0', '2.1.0'])
    expect(db.prepare('SELECT id, versi FROM modul').all()).toEqual([{ id: 'mat-b-4-pecahan-senilai', versi: '2.1.0' }])
    expect(db.prepare('SELECT count(*) n FROM modul_acuan').get()).toEqual({ n: 2 })
  })
})

describe('pengunci versi terbit', () => {
  const git = (...a: string[]) => execFileSync('git', ['-c', 'user.name=Uji', '-c', 'user.email=uji@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: akar, encoding: 'utf8', stdio: 'pipe' })
  const simpan = () => (git('add', '-A'), git('commit', '-qm', 'uji'))
  const cek = () => execFileSync('node', [resolve('skrip/cek-versi.ts'), 'dasar'], { cwd: akar, encoding: 'utf8', stdio: 'pipe' })

  beforeEach(() => {
    git('init', '-q')
    ubah(`${MAT}/modul.json`, (m) => ((m.status = 'terbit'), (m.perubahan[0].peninjau = 'Guru Uji')))
    simpan()
    git('branch', 'dasar')
  })
  it('menolak perubahan versi terbit dan penghapusan modul', () => {
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.judul = 'Judul lain'))
    simpan()
    expect(cek).toThrow(/sudah terbit/)
    rmSync(join(akar, MAT), { recursive: true })
    simpan()
    expect(cek).toThrow(/tidak boleh dihapus/)
  })
  it('menolak gambar lama yang diganti', () => {
    writeFileSync(join(akar, 'isi/bahan/pecahan-setengah.svg'), '<svg></svg>')
    simpan()
    expect(cek).toThrow(/nama baru/)
  })
  it('mengizinkan versi baru dan perubahan modul contoh', () => {
    ubah(`${MAT}/versi/1.0.0.json`, () => {}, `${MAT}/versi/1.0.1.json`)
    tambahVersi('1.0.1')
    ubah('isi/modul/ipa-d-7-suhu/versi/1.0.0.json', (m) => (m.judul = 'Mengukur suhu'))
    simpan()
    expect(cek()).toMatch(/aman/)
  })
})

describe('ucapan', () => {
  const ringkas = (t: string, d: string, n?: string[]) => {
    const b = bandingkan(t, d, n)
    return [b.terdengar, b.jumlah, b.kata.filter((k) => k.keadaan === 'tidak').map((k) => k.teks)]
  }
  it('menyamakan singkatan, angka, tanda baca, dan huruf besar', () => {
    expect(ringkas("I'm 25, and it's fine.", 'i am twenty-five and IT IS fine')).toEqual([5, 5, []])
    expect(ringkas("I get up at five o'clock.", "I get up at 5 o'clock.")).toEqual([6, 6, []])
    expect(ringkas("I can’t go.", 'I cannot go')).toEqual([3, 3, []])
  })
  it('menandai kata yang hilang tanpa menggeser kata lain', () => {
    expect(ringkas('Many families here make cloth by hand.', 'Many family here um make cloth hand')).toEqual([5, 7, ['families', 'by']])
    expect(ringkas('the cat and the dog', 'the dog').slice(0, 2)).toEqual([2, 5])
    expect(ringkas('Good morning', '')).toEqual([0, 2, ['Good', 'morning']])
  })
  it('tidak menghitung nama', () => {
    expect(ringkas('Welcome to Troso village.', 'Welcome to Toronto village', ['Troso'])).toEqual([3, 3, []])
  })
  it('mengenali kata bantu dalam bentuk lain', () => {
    expect(kataTerpakai(['make', 'there is', 'price'], 'There is a woman making cloth')).toEqual(['make', 'there is'])
  })
})

describe('pdf', () => {
  const isi = bacaIsi('isi')
  const susun = (id: string, kode: KodeFormat, status = 'contoh') => {
    const v = isi.modul.find((m) => m.meta.id === id)!.versi[0]!
    return JSON.stringify(susunPdf({ id, versi: v.versi, status, isi: v.isi, acuan: [] }, kode, {}, 'a4', {}))
  }
  it('membuat berkas untuk semua modul dan format', async () => {
    for (const m of isi.modul)
      for (const kode of Object.keys(FORMAT) as KodeFormat[]) {
        const kertas: KodeKertas = kode === 'rpm' ? 'f4' : 'a4'
        const teks = (await pdfModul(isi, 'isi', m.meta.id, kode, kertas)).toString('latin1')
        expect(teks.slice(0, 5)).toBe('%PDF-')
        const halaman = [...teks.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)]
        expect(halaman.length, `${kode} ${m.meta.id}`).toBeGreaterThan(0)
        expect(halaman.length, `${kode} ${m.meta.id}`).toBeLessThanOrEqual(kode === 'rpp' ? 3 + Math.ceil(m.versi[0]!.isi.alokasi.pertemuan / 2) : 16)
        expect(Math.round((Number(halaman[0]![2]) / 72) * 25.4)).toBe(KERTAS[kertas].tinggi)
      }
  }, 60_000)
  it('memberi isi yang sesuai formatnya', () => {
    const rpp = susun('mat-b-4-pecahan-senilai', 'rpp')
    for (const ada of ['A. Tujuan pembelajaran', 'C. Penilaian', 'Belum ditinjau guru']) expect(rpp).toContain(ada)
    for (const tiada of ['Kunci jawaban', 'LKPD 1: Kertas lipat', 'Perlu bantuan: ']) expect(rpp).not.toContain(tiada)
    const rpm = susun('mat-b-4-pecahan-senilai', 'rpm')
    for (const ada of ['A. Identifikasi', 'B. Desain pembelajaran', 'C. Pengalaman belajar', 'D. Asesmen', 'Kunci jawaban']) expect(rpm).toContain(ada)
    expect(rpm.indexOf('Mengetahui,')).toBeLessThan(rpm.indexOf('LKPD 1: Kertas lipat'))
    expect(rpm.indexOf('LKPD 1: Kertas lipat')).toBeLessThan(rpm.indexOf('Kunci jawaban'))
    expect(susun('mat-b-4-pecahan-senilai', 'modul-ajar')).toContain('Untuk murid')
    expect(susun('fikih-d-7-wudu', 'rpp')).toContain('Kurikulum Berbasis Cinta')
    expect(susun('fikih-d-7-wudu', 'rpp')).toContain('Kepala madrasah')
    expect(susun('fikih-d-7-wudu', 'rpp', 'terbit')).not.toContain('Contoh. Belum')
  })
  it('mengubah baris bernomor menjadi daftar dan menjaga jorokan', () => {
    expect(teksBebas('Kerjakan.\n1. Satu\n2. Dua\n\nULANGI:\n  GAMBAR')).toMatchObject([
      { text: 'Kerjakan.' }, { start: 1, ol: [{ text: 'Satu' }, { text: 'Dua' }] }, { text: 'ULANGI:', margin: [0, 0, 0, 2] }, { text: 'GAMBAR', margin: [12, 0, 0, 2] },
    ])
  })
})
