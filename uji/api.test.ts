import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { describe, expect, it, vi } from 'vitest'
import app from '../api/index.ts'

declare global {
  interface ImportMeta { glob(pola: string, pilihan?: { eager: true; import: string }): Record<string, unknown> }
}
// Dihitung dari folder isi, supaya menambah modul tidak merusak uji.
const berkas = <T,>(b: Record<string, unknown>) => Object.values(b) as T[]
const meta = berkas<{ id: string; topik: string[] }>(import.meta.glob('../isi/modul/*/modul.json', { eager: true, import: 'default' }))
const isiModul = berkas<any>(import.meta.glob('../isi/modul/*/versi/1.0.0.json', { eager: true, import: 'default' }))
const jumlahUjian = Object.keys(import.meta.glob('../isi/ujian/*.json')).length
const jumlahRiset = Object.keys(import.meta.glob('../isi/riset/artikel/*.json')).length

const ambil = async (jalur: string) => {
  const r = await app.request(`/api/v1${jalur}`, {}, env)
  return { r, isi: (await r.json()) as any }
}

describe('katalog', () => {
  it('menampilkan semua modul contoh', async () => {
    const { r, isi } = await ambil('/modul')
    expect(r.status).toBe(200)
    expect(isi.jumlah).toBe(meta.length)
    const semua = [...isi.modul]
    for (let h = 2; semua.length < isi.jumlah && h < 50; h++) semua.push(...(await ambil(`/modul?halaman=${h}`)).isi.modul)
    expect(semua.map((m: any) => m.id).sort()).toEqual(meta.map((m) => m.id).sort())
    expect(semua.map((m: any) => m.kelas)).toEqual(isiModul.map((m) => m.kelas).sort())
  })
  it('menyaring menurut jenjang, kelas, dan kata', async () => {
    expect((await ambil('/modul?jenjang=mts')).isi.jumlah).toBe(isiModul.filter((m) => m.jenjang.includes('mts')).length)
    expect((await ambil('/modul?jenjang=smp')).isi.jumlah).toBe(isiModul.filter((m) => m.jenjang.includes('smp')).length)
    expect((await ambil('/modul?kelas=4&mapel=mat&cari=')).isi.jumlah).toBe(isiModul.filter((m) => m.kelas === 4 && m.mapel === 'mat').length)
    expect((await ambil('/modul?cari=WUDU')).isi.jumlah).toBe(1)
    expect((await ambil('/modul?cari=jepara')).isi.modul[0].daerah).toBe('Kabupaten Jepara')
    expect((await ambil('/modul?pendekatan=etnomatematika&mode=unplugged')).isi.jumlah).toBe(isiModul.filter((m) => m.strategi?.pendekatan.includes('etnomatematika') && m.strategi.mode.pilihan === 'unplugged').length)
    expect((await ambil('/modul?mode=plugged')).isi.jumlah).toBe(0)
    expect((await ambil('/modul?cari=%25')).isi.jumlah).toBe(0)
  })
  it('membedakan guru kelas, guru mapel SD, dan guru mapel SMP', async () => {
    const jumlah = async (p: string) => (await ambil(`/modul?pengajar=${p}`)).isi
    const [kelas, dasar, menengah] = [await jumlah('guru-kelas'), await jumlah('guru-mapel-dasar'), await jumlah('guru-mapel-menengah')]
    expect(kelas.jumlah + dasar.jumlah + menengah.jumlah).toBe(meta.length)
    expect(kelas.modul.every((m: any) => m.kelas <= 6 && !['pjok', 'agama', 'bing'].includes(m.mapel))).toBe(true)
    expect(menengah.jumlah).toBe(isiModul.filter((m) => m.kelas > 6).length)
    expect((await ambil('/modul?pengajar=siapa')).r.status).toBe(400)
  })
  it('menolak saringan yang salah', async () => {
    expect((await ambil('/modul?kelas=12')).r.status).toBe(400)
    expect((await ambil('/modul?jenjang=sma')).r.status).toBe(400)
  })
})

describe('modul', () => {
  it('memberi isi lengkap beserta acuan dan sidik', async () => {
    const { r, isi } = await ambil('/modul/fikih-d-7-wudu')
    expect(r.status).toBe(200)
    expect(isi.versi).toBe('1.0.0')
    expect(isi.sidik).toMatch(/^[0-9a-f]{64}$/)
    expect(isi.acuan).toHaveLength(3)
    expect(isi.isi.pelaksanaan).toHaveLength(2)
  })
  it('menyertakan kunci jawaban', async () => {
    const { isi } = await ambil('/modul/mat-b-4-pecahan-senilai')
    for (const s of isi.isi.evaluasi.soal) expect(s.kunci.length).toBeGreaterThan(0)
  })
  it('memberi riwayat dan pesan yang jelas saat tidak ada', async () => {
    expect((await ambil('/modul/ipa-d-7-suhu/versi')).isi.versi).toHaveLength(1)
    const { r, isi } = await ambil('/modul/tidak-ada')
    expect(r.status).toBe(404)
    expect(isi.pesan).toBe('Modul ini tidak ada.')
    expect((await ambil('/modul/ipa-d-7-suhu/versi/9.0.0')).r.status).toBe(404)
    expect((await ambil('/modul/ipa-d-7-suhu/versi/abc')).r.status).toBe(400)
  })
})

it('mendaftar acuan beserta jumlah pemakainya', async () => {
  const { isi } = await ambil('/acuan')
  expect(isi.acuan.find((a: any) => a.id === 'standar-proses-1-2026').dipakaiModul).toBe(isiModul.filter((m) => m.acuan.includes('standar-proses-1-2026')).length)
})

it('memberi topik semua kelas dalam satu fase', async () => {
  for (const [id, kelas] of [['mtk-4', [3, 4]], ['mtk-9', [7, 8, 9]], ['kka-6', [5, 6]], ['ktb-3', [3, 4]]] as const) {
    const { isi } = await ambil(`/peta/${id}/fase`)
    expect(isi.kelas.map((k: any) => k.kelas)).toEqual(kelas)
    expect(isi.kelas.every((k: any) => k.topik.every((t: any) => t.kelas === k.kelas))).toBe(true)
  }
  expect((await ambil('/peta/tidak-ada/fase')).r.status).toBe(404)
})

it('memberi peta kurikulum beserta modul di setiap topik', async () => {
  const { isi } = await ambil('/peta')
  expect(isi.peta.reduce((n: number, p: any) => n + p.jumlah, 0)).toBe(1556)
  expect(isi.peta.find((p: any) => p.id === 'inf-7')).toMatchObject({ jumlah: 8, terisi: 2, terbit: 0, dikurasi: false, jenjang: ['smp', 'mts'] })
  const mat = (await ambil('/peta/mtk-4')).isi
  expect(mat.topik.map((t: any) => t.modul.length)).toEqual([1, 2, 3, 4, 5, 6].map((n) => meta.filter((m) => m.topik.includes(`SIGRAK-SD-2026-R1-MTK-K4-0${n}`)).length))
  expect(mat.topik[1].modul[0]).toMatchObject({ id: 'mat-b-4-pecahan-senilai', status: 'contoh' })
  expect(mat.isi).toBeUndefined()
  expect(mat).toMatchObject({ jamResmi: 180, naskah: [expect.stringContaining('046/H/KR/2025'), expect.stringContaining('13/2025'), expect.stringContaining('KMA 1503/2025')] })
  expect(mat.capaian.find((c: any) => c.kode === mat.topik[1].cp[0]).teks).toContain('pecahan senilai')
  expect((await ambil('/peta/big-1')).isi).toMatchObject({ jamResmi: null, capaian: [] })
  expect((await ambil('/modul/mat-b-4-pecahan-senilai')).isi.topik).toEqual([{ kode: 'SIGRAK-SD-2026-R1-MTK-K4-02', judul: 'Pecahan', peta: 'mtk-4' }])
  expect((await ambil('/peta/tidak-ada')).r.status).toBe(404)
})

it('memberi pilihan pendekatan untuk inti yang sama', async () => {
  const { isi } = await ambil('/modul/mat-b-4-bangun-datar-proyek')
  expect(isi).toMatchObject({ inti: 'mat-b-4-bangun-datar', varian: 'Proyek' })
  expect(isi.pilihan.map((p: any) => p.nama)).toEqual(['Budaya lokal', 'Permainan', 'Proyek'])
  expect(isi.pilihan[0]).toMatchObject({ id: 'mat-b-4-bangun-datar', cocok: expect.any(String) })
  expect((await ambil('/modul/ipa-d-7-suhu')).isi.pilihan).toEqual([])
})

it('memberi riset menurut tema beserta modul pemakainya', async () => {
  const { isi } = await ambil('/riset?tema=etnomatematika')
  expect(isi.riset.map((r: any) => r.id)).toEqual(['etnomatematika-tenun-troso-2026'])
  expect(isi.riset[0].modul).toContainEqual({ id: 'informatika-d-7-pola-tenun', judul: 'Kode di balik tenun Troso' })
  expect((await ambil('/riset')).isi.riset).toHaveLength(jumlahRiset)
  expect((await ambil('/riset?tema=constructor')).r.status).toBe(400)
})

it('memberi paket ujian lengkap dengan kunci', async () => {
  const { isi } = await ambil('/ujian')
  expect(isi.ujian.find((u: any) => u.id === 'mat-b-4-ulangan-pecahan')).toMatchObject({ jumlahSoal: 5 })
  for (const u of isi.ujian) expect(u).not.toHaveProperty('soal')
  for (const u of isi.ujian) expect(u).not.toHaveProperty('rujukan')
  expect((await ambil('/ujian/mat-b-4-akhir-semester-2')).isi.rujukan[0].gambar.berkas).toBe('enam-bangun-bernomor.svg')
  expect((await ambil('/ujian/mat-b-4-ulangan-pecahan')).isi.soal[0].kunci).toBe('B')
  expect((await ambil('/ujian/tidak-ada')).r.status).toBe(404)
})

describe('gambar dari B2', () => {
  const b2 = { BACKBLAZE_ENDPOINT: 'https://s3.us-west-004.backblazeb2.com/', BACKBLAZE_BUCKETNAME: 'uji', BACKBLAZE_KEYID: 'id-uji', BACKBLAZE_APPLICATIONKEY: 'kunci-uji' }
  const minta = async (jalur: string, tambahan: object, balas = () => new Response('<svg/>')) => {
    const dikirim: Request[] = []
    vi.stubGlobal('fetch', async (r: Request) => (dikirim.push(r), balas()))
    const ctx = createExecutionContext()
    const r = await app.request(jalur, {}, { ...env, ...tambahan }, ctx)
    await r.arrayBuffer()
    await waitOnExecutionContext(ctx)
    vi.unstubAllGlobals()
    return { r, dikirim }
  }

  it('menandatangani permintaan dan tidak membocorkan kunci', async () => {
    const { r, dikirim } = await minta('/bahan/satu.svg', b2)
    expect(r.status).toBe(200)
    expect(r.headers.get('Content-Type')).toBe('image/svg+xml')
    expect(r.headers.get('Content-Security-Policy')).toContain('sandbox')
    expect(dikirim[0]!.url).toBe('https://s3.us-west-004.backblazeb2.com/uji/satu.svg')
    expect(dikirim[0]!.headers.get('Authorization')).toContain('id-uji')
    expect(dikirim[0]!.headers.get('Authorization')).toContain('/us-west-004/s3/')
    expect(JSON.stringify([...r.headers])).not.toContain('uji')
  })
  it('tidak menanyakan B2 lagi saat gambar sudah tersimpan', async () => {
    await minta('/bahan/dua.svg', b2)
    expect((await minta('/bahan/dua.svg', b2)).dikirim).toHaveLength(0)
  })
  it('menjelaskan kegagalan tanpa rincian B2', async () => {
    expect((await minta('/bahan/tiga.svg', {})).r.status).toBe(503)
    expect((await minta('/bahan/rahasia.txt', b2)).r.status).toBe(404)
    expect((await minta('/bahan/empat.svg', b2, () => new Response('', { status: 404 }))).r.status).toBe(404)
    expect((await minta('/bahan/lima.svg', b2, () => new Response('', { status: 403 }))).r.status).toBe(502)
  })
})

describe('speaking', () => {
  const kirim = (opsi: { ai?: () => Promise<unknown>; boleh?: boolean; kepala?: Record<string, string>; isi?: Uint8Array<ArrayBuffer> } = {}) => {
    const run = vi.fn(opsi.ai ?? (async () => ({ text: ' Welcome to my village. ' })))
    const lingkungan = { ...env, AI: { run }, BATAS_SPEAKING: { limit: async () => ({ success: opsi.boleh ?? true }) } }
    const kepala = { Origin: 'http://localhost', 'Content-Type': 'audio/webm;codecs=opus', ...opsi.kepala }
    return { run, balasan: Promise.resolve(app.request('http://localhost/api/v1/speaking/dengar', { method: 'POST', headers: kepala, body: opsi.isi ?? new Uint8Array(900).fill(255) }, lingkungan as never)) }
  }
  it('mendaftar latihan dan memberi isinya', async () => {
    const { isi } = await ambil('/speaking')
    expect(isi.speaking.map((s: any) => s.id)).toEqual(['bing-c-5-my-school-day', 'bing-d-7-welcome-to-my-village'])
    expect((await ambil('/speaking/bing-c-5-my-school-day')).isi.jawab).toHaveLength(3)
    expect((await ambil('/speaking/tidak-ada')).r.status).toBe(404)
  })
  it('menulis rekaman tanpa menyimpannya', async () => {
    const { run, balasan } = kirim()
    const r = await balasan
    expect(r.status).toBe(200)
    expect(await r.json()).toEqual({ teks: 'Welcome to my village.' })
    expect(r.headers.get('Cache-Control')).toBe('no-store')
    expect(r.headers.get('Access-Control-Allow-Origin')).toBeNull()
    const [model, masukan] = run.mock.calls[0] as unknown as [string, { audio: string; language: string }]
    expect(model).toBe('@cf/openai/whisper-large-v3-turbo')
    expect(atob(masukan.audio)).toHaveLength(900)
    expect(masukan.language).toBe('en')
  })
  it('menolak situs lain, bentuk lain, rekaman kosong, dan rekaman besar tanpa memakai jatah AI', async () => {
    const kasus = [
      [{ kepala: { Origin: 'https://situs-lain.example' } }, 403],
      [{ kepala: { 'Content-Type': 'text/plain' } }, 415],
      [{ isi: new Uint8Array(10) }, 400],
      [{ isi: new Uint8Array(1536 * 1024 + 1) }, 413],
      [{ boleh: false }, 429],
    ] as const
    for (const [opsi, status] of kasus) {
      const { run, balasan } = kirim(opsi)
      expect((await balasan).status).toBe(status)
      expect(run).not.toHaveBeenCalled()
    }
  })
  it('menjelaskan saat jatah habis dan saat AI gagal', async () => {
    const catat = vi.spyOn(console, 'error').mockImplementation(() => {})
    const habis = await kirim({ ai: async () => { throw new Error('3036: You have used up your daily free allocation of 10,000 neurons') } }).balasan
    expect(habis.status).toBe(503)
    expect(((await habis.json()) as any).pesan).toMatch(/sudah habis/)
    expect((await kirim({ ai: async () => { throw new Error('5004: Invalid data') } }).balasan).status).toBe(502)
    catat.mockRestore()
  })
})

describe('sinkronisasi', () => {
  const cerna = async (x: unknown) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(x))))].map((b) => b.toString(16).padStart(2, '0')).join('')
  it('mendaftar semua isi dengan sidik yang bisa diperiksa penerima', async () => {
    const { r, isi } = await ambil('/sinkron')
    expect(r.headers.get('Cache-Control')).toBe('public, max-age=60')
    expect(isi.isi.map((b: any) => b.jenis)).toEqual([...meta.map(() => 'modul'), 'speaking', 'speaking', ...Array.from({ length: jumlahUjian }, () => 'ujian')])
    for (const b of isi.isi) {
      const { isi: balasan } = await ambil(b.alamat.replace('/api/v1', ''))
      expect(await cerna(b.jenis === 'modul' ? balasan.isi : balasan), b.id).toBe(b.sidik)
      expect(b.layak).toBe(false)
    }
  })
  it('menjawab 304 selama tidak ada perubahan', async () => {
    const etag = (await ambil('/sinkron')).r.headers.get('ETag')!
    const lagi = () => app.request('/api/v1/sinkron', { headers: { 'If-None-Match': etag } }, env)
    expect((await lagi()).status).toBe(304)
    await env.DB.prepare("UPDATE modul SET status = 'terbit' WHERE id = 'ipa-d-7-suhu'").run()
    const r = await lagi()
    expect(r.status).toBe(200)
    expect(((await r.json()) as any).isi.filter((b: any) => b.layak).map((b: any) => b.id)).toEqual(['ipa-d-7-suhu'])
    await env.DB.prepare("UPDATE modul SET status = 'contoh' WHERE id = 'ipa-d-7-suhu'").run()
  })
  it('memberi JSON Schema untuk setiap jenis', async () => {
    for (const j of ['modul', 'ujian', 'speaking']) expect((await ambil(`/skema/${j}`)).isi.type).toBe('object')
    expect((await ambil('/skema/constructor')).r.status).toBe(404)
  })
})
