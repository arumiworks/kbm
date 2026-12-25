import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { kirimBahan } from '../skrip/kirim-bahan.ts'
import { buatSql } from '../skrip/sql.ts'

let akar: string
beforeEach(() => {
  akar = mkdtempSync(join(tmpdir(), 'isi-'))
  cpSync('isi', join(akar, 'isi'), { recursive: true })
})
afterEach(() => rmSync(akar, { recursive: true, force: true }))

const MAT = 'isi/modul/mat-b-4-pecahan-senilai'
const ubah = (berkas: string, fn: (d: any) => void, tujuan = berkas) => {
  const d = JSON.parse(readFileSync(join(akar, berkas), 'utf8'))
  fn(d)
  writeFileSync(join(akar, tujuan), JSON.stringify(d, null, 2))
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
  it('meminta angka pertama naik saat tujuan berubah', () => {
    const ganti = (m: any) => (m.perencanaan.tujuan[0].teks = 'Tujuan yang baru sama sekali.')
    ubah(`${MAT}/versi/1.0.0.json`, ganti, `${MAT}/versi/1.1.0.json`)
    tambahVersi('1.1.0')
    expect(baca).toThrow(/angka pertama harus naik/)
  })
})

describe('gambar', () => {
  it('menolak SVG berskrip dan berkas yang salah jenis', () => {
    writeFileSync(join(akar, 'isi/bahan/jahat.svg'), '<svg onload="x()"></svg>')
    writeFileSync(join(akar, 'isi/bahan/palsu.webp'), 'bukan gambar')
    expect(baca).toThrow(/tidak boleh berisi skrip[\s\S]*bukan webp/)
  })
  it('hanya mengirim gambar yang belum ada di B2', async () => {
    writeFileSync(join(akar, 'isi/bahan/baru.svg'), '<svg></svg>')
    const minta: string[] = []
    const palsu = (async (r: Request) => {
      minta.push(`${r.method} ${new URL(r.url).pathname}${new URL(r.url).search}`)
      if (r.method === 'PUT') return new Response()
      return new Response(r.url.includes('continuation') ? '<Key>pecahan-setengah.svg</Key>' : '<Key>lain.svg</Key><NextContinuationToken>a=</NextContinuationToken>')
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

  it('diperiksa, tetapi tidak pernah dikirim ke D1', () => {
    tulis(paket)
    expect(baca().ujian).toHaveLength(1)
    expect(buatSql(baca()).join()).not.toContain('RAHASIA-UJIAN')
  })
  it('menolak kunci di luar pilihan dan paket siap tanpa peninjau', () => {
    tulis({ ...paket, status: 'siap', soal: [{ ...paket.soal[0], kunci: 'E' }] })
    expect(baca).toThrow(/Kunci E tidak ada/)
    expect(baca).toThrow(/peninjau/)
  })
})

describe('sinkronisasi ke D1', () => {
  const siapkan = () => {
    const db = new DatabaseSync(':memory:')
    db.exec('PRAGMA foreign_keys = ON;' + readFileSync('migrasi/0001_awal.sql', 'utf8'))
    return db
  }
  const kirim = (db: DatabaseSync) => buatSql(baca()).forEach((s) => db.exec(s))

  it('bisa diulang, menahan versi yang belum dipilih, dan membuang yang hilang', () => {
    const db = siapkan()
    kirim(db)
    ubah(`${MAT}/versi/1.0.0.json`, (m) => (m.evaluasi.pengayaan = ["Tantangan dengan tanda ' petik."]), `${MAT}/versi/1.1.0.json`)
    tambahVersi('1.1.0')
    kirim(db)
    const versi = () => db.prepare('SELECT versi FROM modul_versi WHERE modul_id = ? ORDER BY versi').all('mat-b-4-pecahan-senilai').map((b) => b.versi)
    expect(versi()).toEqual(['1.0.0'])
    ubah(`${MAT}/modul.json`, (m) => (m.versiTerbit = '1.1.0'))
    rmSync(join(akar, 'isi/modul/ipa-d-7-suhu'), { recursive: true })
    ubah('isi/modul/fikih-d-7-wudu/modul.json', (m) => (m.status = 'draf'))
    kirim(db)
    expect(versi()).toEqual(['1.0.0', '1.1.0'])
    expect(db.prepare('SELECT id, versi FROM modul').all()).toEqual([{ id: 'mat-b-4-pecahan-senilai', versi: '1.1.0' }])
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
