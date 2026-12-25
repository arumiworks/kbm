import type { Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { faseDariKelas } from '../skema/daftar.ts'
import type { Jenjang } from '../skema/daftar.ts'
import type { Capaian } from '../skema/capaian.ts'
import type { Topik } from '../skema/peta.ts'

type C = Context<{ Bindings: { DB: D1Database } }>
type Baris = { id: string; kode: string; nama: string; mapel: string; jenis: string; kelas: number; jenjang: string; dikurasi: number; jumlah: number }
const rapikan = (b: Baris) => ({ ...b, jenjang: JSON.parse(b.jenjang) as Jenjang[], dikurasi: !!b.dikurasi })
const KOLOM = 'p.id, p.kode, p.nama, p.mapel, p.jenis, p.kelas, p.jenjang, p.dikurasi, p.jumlah'

/** Jumlah topik dan yang sudah punya modul, untuk setiap mata pelajaran di setiap kelas. */
export async function daftarPeta(c: C) {
  const { results } = await c.env.DB.prepare(
    `SELECT ${KOLOM}, count(DISTINCT CASE WHEN m.id IS NOT NULL THEN t.topik END) AS terisi, count(DISTINCT CASE WHEN m.status = 'terbit' THEN t.topik END) AS terbit
     FROM peta p LEFT JOIN modul_topik t ON t.peta_id = p.id LEFT JOIN modul m ON m.id = t.modul_id AND m.status <> 'arsip'
     GROUP BY p.id ORDER BY CASE p.jenis WHEN 'wajib' THEN 1 WHEN 'pilihan' THEN 2 ELSE 3 END, p.nama, p.kelas`,
  ).all<Baris & { terisi: number; terbit: number }>()
  return c.json({ peta: results.map((b) => ({ ...b, ...rapikan(b) })) })
}

export async function satuPeta(c: C) {
  const id = c.req.param('id')
  const [p, m] = await c.env.DB.batch([
    c.env.DB.prepare(`SELECT ${KOLOM}, p.isi, p.capaian, p.jam_resmi AS jamResmi, p.naskah FROM peta p WHERE p.id = ?`).bind(id),
    c.env.DB.prepare("SELECT t.topik, m.id, m.judul, m.status, m.varian FROM modul_topik t JOIN modul m ON m.id = t.modul_id WHERE t.peta_id = ? AND m.status <> 'arsip' ORDER BY coalesce(m.inti, m.id), m.varian, m.judul").bind(id),
  ])
  const b = p!.results[0] as (Baris & { isi: string; capaian: string; jamResmi: number | null; naskah: string }) | undefined
  if (!b) throw new HTTPException(404, { message: 'Peta ini tidak ada.' })
  const { isi, capaian, naskah, jamResmi, ...rincian } = b
  const modul = m!.results as { topik: string; id: string; judul: string; status: string; varian: string | null }[]
  return c.json({ ...rapikan(rincian), jamResmi, naskah: JSON.parse(naskah) as string[], capaian: JSON.parse(capaian) as Capaian['capaian'], topik: (JSON.parse(isi) as Topik[]).map((t) => ({ ...t, modul: modul.filter((x) => x.topik === t.kode).map(({ topik: _, ...x }) => x) })) })
}

/** Topik semua kelas dalam satu fase, karena alur tujuan pembelajaran harus tuntas satu fase. */
export async function petaSefase(c: C) {
  const id = c.req.param('id')
  const ini = await c.env.DB.prepare('SELECT kode, kelas FROM peta WHERE id = ?').bind(id).first<{ kode: string; kelas: number }>()
  if (!ini) throw new HTTPException(404, { message: 'Peta ini tidak ada.' })
  const { results } = await c.env.DB.prepare('SELECT id, kelas, isi FROM peta WHERE kode = ? ORDER BY kelas').bind(ini.kode).all<{ id: string; kelas: number; isi: string }>()
  const fase = faseDariKelas(ini.kelas)
  return c.json({ fase, kelas: results.filter((b) => faseDariKelas(b.kelas) === fase).map((b) => ({ id: b.id, kelas: b.kelas, topik: JSON.parse(b.isi) as Topik[] })) })
}
