import { Hono } from 'hono'
import { ambilBahan } from './bahan.ts'
import type { RahasiaB2 } from './bahan.ts'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'
import { JENJANG, MAPEL } from '../skema/daftar.ts'
import { POLA_VERSI, tanpaKunci } from '../skema/modul.ts'
import type { IsiModul } from '../skema/modul.ts'

type Ikatan = { Bindings: { DB: D1Database } & RahasiaB2 }

const PER_HALAMAN = 24
const kosongJadiHilang = (v: unknown) => (v === '' ? undefined : v)
const Saring = z.object({
  jenjang: z.preprocess(kosongJadiHilang, z.enum(Object.keys(JENJANG) as [string, ...string[]]).optional()),
  mapel: z.preprocess(kosongJadiHilang, z.enum(Object.keys(MAPEL) as [string, ...string[]]).optional()),
  kelas: z.preprocess(kosongJadiHilang, z.coerce.number().int().min(1).max(9).optional()),
  cari: z.preprocess(kosongJadiHilang, z.string().trim().max(80).optional()),
  halaman: z.preprocess(kosongJadiHilang, z.coerce.number().int().min(1).max(1000).default(1)),
})

const KOLOM_MODUL = 'id, judul, ringkasan, mapel, kelas, fase, jenjang, pertemuan, status, versi, diperbarui'
type BarisModul = Record<'id' | 'judul' | 'ringkasan' | 'mapel' | 'fase' | 'jenjang' | 'status' | 'versi' | 'diperbarui', string> & { kelas: number; pertemuan: number }
const rapikan = (m: BarisModul) => ({ ...m, jenjang: JSON.parse(m.jenjang) as string[] })

const v1 = new Hono<Ikatan>()

v1.use(async (c, next) => {
  await next()
  c.header('Access-Control-Allow-Origin', '*')
  if (c.res.ok) c.header('Cache-Control', 'public, max-age=300')
})

v1.get('/modul', async (c) => {
  const hasil = Saring.safeParse(c.req.query())
  if (!hasil.success)
    return c.json({ pesan: 'Saringan belum benar.', rincian: hasil.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) }, 400)
  const s = hasil.data
  const syarat = ["status <> 'arsip'"]
  const isi: (string | number)[] = []
  if (s.kelas) syarat.push('kelas = ?'), isi.push(s.kelas)
  if (s.mapel) syarat.push('mapel = ?'), isi.push(s.mapel)
  if (s.jenjang) syarat.push('EXISTS (SELECT 1 FROM json_each(modul.jenjang) WHERE value = ?)'), isi.push(s.jenjang)
  if (s.cari) {
    const pola = `%${s.cari.replace(/[\\%_]/g, '\\$&')}%`
    syarat.push("(judul LIKE ? ESCAPE '\\' OR ringkasan LIKE ? ESCAPE '\\')")
    isi.push(pola, pola)
  }
  const di = syarat.join(' AND ')
  const [daftar, jumlah] = await c.env.DB.batch([
    c.env.DB.prepare(`SELECT ${KOLOM_MODUL} FROM modul WHERE ${di} ORDER BY kelas, mapel, judul LIMIT ? OFFSET ?`).bind(...isi, PER_HALAMAN, (s.halaman - 1) * PER_HALAMAN),
    c.env.DB.prepare(`SELECT count(*) AS n FROM modul WHERE ${di}`).bind(...isi),
  ])
  return c.json({
    modul: (daftar!.results as BarisModul[]).map(rapikan),
    jumlah: (jumlah!.results[0] as { n: number }).n,
    halaman: s.halaman,
    perHalaman: PER_HALAMAN,
  })
})

const ambil = async (db: D1Database, id: string, versi?: string) => {
  const m = await db.prepare(`SELECT ${KOLOM_MODUL} FROM modul WHERE id = ?`).bind(id).first<BarisModul>()
  if (!m) throw new HTTPException(404, { message: 'Modul ini tidak ada.' })
  const [v, a] = await db.batch([
    db.prepare('SELECT versi, tanggal, catatan, penulis, peninjau, sidik, isi FROM modul_versi WHERE modul_id = ? AND versi = ?').bind(id, versi ?? m.versi),
    db.prepare('SELECT a.id, a.judul, a.jenis, a.tahun, a.digantikan_oleh AS digantikanOleh FROM modul_acuan ma JOIN acuan a ON a.id = ma.acuan_id WHERE ma.modul_id = ? ORDER BY a.tahun DESC, a.id').bind(id),
  ])
  const baris = v!.results[0] as { isi: string; versi: string } | undefined
  if (!baris) throw new HTTPException(404, { message: `Versi ${versi} tidak ada.` })
  const { isi, ...rincian } = baris
  return { ...rapikan(m), versiTerbaru: m.versi, ...rincian, acuan: a!.results, isi: tanpaKunci(JSON.parse(isi) as IsiModul) }
}

v1.get('/modul/:id', async (c) => c.json(await ambil(c.env.DB, c.req.param('id'))))

v1.get('/modul/:id/versi', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT versi, tanggal, catatan, penulis, peninjau, sidik FROM modul_versi WHERE modul_id = ? ORDER BY mayor DESC, minor DESC, tambalan DESC',
  ).bind(c.req.param('id')).all()
  if (!results.length) throw new HTTPException(404, { message: 'Modul ini tidak ada.' })
  return c.json({ versi: results })
})

v1.get('/modul/:id/versi/:versi', async (c) => {
  const versi = c.req.param('versi')
  if (!POLA_VERSI.test(versi)) throw new HTTPException(400, { message: 'Tulis versi seperti 1.0.0.' })
  return c.json(await ambil(c.env.DB, c.req.param('id'), versi))
})

v1.get('/acuan', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, judul, jenis, tahun, digantikan_oleh AS digantikanOleh, catatan, (SELECT count(*) FROM modul_acuan WHERE acuan_id = acuan.id) AS dipakaiModul FROM acuan ORDER BY tahun DESC, id',
  ).all()
  return c.json({ acuan: results })
})

const app = new Hono<Ikatan>()
app.route('/api/v1', v1)

app.get('/bahan/:berkas', async (c) => {
  const simpanan = (caches as unknown as { default: Cache }).default
  const kunci = new Request(new URL(c.req.path, c.req.url))
  const ada = await simpanan.match(kunci)
  if (ada) return ada
  const r = await ambilBahan(c.req.param('berkas'), c.env)
  if (r.ok) c.executionCtx.waitUntil(simpanan.put(kunci, r.clone()))
  return r
})

app.notFound((c) => c.json({ pesan: 'Alamat ini tidak ada.' }, 404))
app.onError((e, c) => {
  if (e instanceof HTTPException) return c.json({ pesan: e.message }, e.status)
  console.error(e)
  return c.json({ pesan: 'Data belum bisa dimuat. Coba lagi sebentar lagi.' }, 500)
})

export default app
