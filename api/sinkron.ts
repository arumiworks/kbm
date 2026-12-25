import type { Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'
import { SkemaIsi } from '../skema/modul.ts'
import { SkemaSpeaking } from '../skema/speaking.ts'
import { SkemaUjian } from '../skema/ujian.ts'

type Baris = { jenis: 'modul' | 'ujian' | 'speaking'; id: string; versi: string | null; status: string; sidik: string }
const LAYAK = { modul: 'terbit', ujian: 'siap', speaking: 'siap' } as const

/** Daftar semua isi beserta sidiknya. Penerima mengambil yang sidiknya berbeda, dan menandai yang hilang dari daftar. */
export async function sinkron(c: Context<{ Bindings: { DB: D1Database } }>) {
  const { results } = await c.env.DB.prepare(
    `SELECT 'modul' AS jenis, m.id, m.versi, m.status, v.sidik FROM modul m JOIN modul_versi v ON v.modul_id = m.id AND v.versi = m.versi
     UNION ALL SELECT 'ujian', id, NULL, json_extract(isi, '$.status'), sidik FROM ujian
     UNION ALL SELECT 'speaking', id, NULL, json_extract(isi, '$.status'), sidik FROM speaking
     ORDER BY 1, 2`,
  ).all<Baris>()
  const isi = results.map((b) => ({
    ...b,
    /** Sudah ditinjau guru. Hanya yang ini yang boleh sampai ke guru di aplikasi penerima. */
    layak: b.status === LAYAK[b.jenis],
    alamat: b.versi ? `/api/v1/modul/${b.id}/versi/${b.versi}` : `/api/v1/${b.jenis}/${b.id}`,
  }))
  const cerna = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(isi)))
  const etag = `W/"${[...new Uint8Array(cerna)].map((b) => b.toString(16).padStart(2, '0')).join('')}"`
  c.header('ETag', etag)
  c.header('Cache-Control', 'public, max-age=60')
  if (c.req.header('If-None-Match') === etag) return c.body(null, 304)
  return c.json({ format: 1, isi })
}

const BENTUK = { modul: SkemaIsi, ujian: SkemaUjian, speaking: SkemaSpeaking }
const jadi = new Map<string, unknown>()

export function skema(c: Context) {
  const jenis = c.req.param('jenis') ?? ''
  if (!Object.hasOwn(BENTUK, jenis)) throw new HTTPException(404, { message: 'Skema ini tidak ada. Pilih modul, ujian, atau speaking.' })
  if (!jadi.has(jenis)) jadi.set(jenis, z.toJSONSchema(BENTUK[jenis as keyof typeof BENTUK]))
  return c.json(jadi.get(jenis) as object)
}
