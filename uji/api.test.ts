import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { describe, expect, it, vi } from 'vitest'
import app from '../api/index.ts'

const ambil = async (jalur: string) => {
  const r = await app.request(`/api/v1${jalur}`, {}, env)
  return { r, isi: (await r.json()) as any }
}

describe('katalog', () => {
  it('menampilkan ketiga modul contoh', async () => {
    const { r, isi } = await ambil('/modul')
    expect(r.status).toBe(200)
    expect(isi.jumlah).toBe(3)
    expect(isi.modul.map((m: any) => m.id)).toEqual(['mat-b-4-pecahan-senilai', 'fikih-d-7-wudu', 'ipa-d-7-suhu'])
  })
  it('menyaring menurut jenjang, kelas, dan kata', async () => {
    expect((await ambil('/modul?jenjang=mts')).isi.jumlah).toBe(2)
    expect((await ambil('/modul?jenjang=smp')).isi.jumlah).toBe(1)
    expect((await ambil('/modul?kelas=4&mapel=mat&cari=')).isi.jumlah).toBe(1)
    expect((await ambil('/modul?cari=WUDU')).isi.jumlah).toBe(1)
    expect((await ambil('/modul?cari=%25')).isi.jumlah).toBe(0)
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
  it('tidak pernah mengirim kunci jawaban', async () => {
    for (const id of ['mat-b-4-pecahan-senilai', 'ipa-d-7-suhu', 'fikih-d-7-wudu'])
      for (const jalur of [`/modul/${id}`, `/modul/${id}/versi/1.0.0`]) {
        const { isi } = await ambil(jalur)
        expect(isi.isi.evaluasi.soal.length).toBeGreaterThan(0)
        for (const s of isi.isi.evaluasi.soal) expect(Object.keys(s).sort()).toEqual(['pertanyaan', 'tujuan'])
      }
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
  expect(isi.acuan.find((a: any) => a.id === 'standar-proses-1-2026').dipakaiModul).toBe(3)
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
