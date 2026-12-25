import { createHash } from 'node:crypto'
import type { Isi } from './isi.ts'
import { urutVersi } from '../skema/modul.ts'
import { faseDariKelas } from '../skema/daftar.ts'
import { idPeta } from '../skema/peta.ts'

const q = (v: string | number | null | undefined) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replaceAll("'", "''")}'`)
const nilai = (...v: Parameters<typeof q>[0][]) => `(${v.map(q).join(', ')})`

const sidik = (isi: unknown) => createHash('sha256').update(JSON.stringify(isi)).digest('hex')

/** Perintah SQL yang membuat D1 sama persis dengan folder isi. Draf tidak ikut. */
export function buatSql({ acuan, modul, ujian, riset, speaking, peta, capaian, struktur }: Isi): string[] {
  const tampil = modul.filter((m) => m.meta.status !== 'draf')
  const sql: string[] = []
  for (const a of acuan)
    sql.push(
      `INSERT INTO acuan (id, judul, jenis, mapel, tahun, digantikan_oleh, catatan) VALUES ${nilai(a.id, a.judul, a.jenis, JSON.stringify(a.mapel), a.tahun, a.digantikanOleh, a.catatan)} ` +
        'ON CONFLICT (id) DO UPDATE SET judul=excluded.judul, jenis=excluded.jenis, mapel=excluded.mapel, tahun=excluded.tahun, digantikan_oleh=excluded.digantikan_oleh, catatan=excluded.catatan',
    )
  for (const r of riset)
    sql.push(
      `INSERT INTO riset (id, terbit, tema, isi) VALUES ${nilai(r.id, r.terbit, JSON.stringify(r.tema), JSON.stringify(r))} ` +
        'ON CONFLICT (id) DO UPDATE SET terbit=excluded.terbit, tema=excluded.tema, isi=excluded.isi',
    )
  const paket = ujian.filter((u) => u.status !== 'draf')
  for (const u of paket)
    sql.push(
      `INSERT INTO ujian (id, mapel, kelas, isi, sidik) VALUES ${nilai(u.id, u.mapel, u.kelas, JSON.stringify(u), sidik(u))} ` +
        'ON CONFLICT (id) DO UPDATE SET mapel=excluded.mapel, kelas=excluded.kelas, isi=excluded.isi, sidik=excluded.sidik',
    )
  const latihan = speaking.filter((s) => s.status !== 'draf')
  for (const s of latihan)
    sql.push(`INSERT INTO speaking (id, kelas, isi, sidik) VALUES ${nilai(s.id, s.kelas, JSON.stringify(s), sidik(s))} ON CONFLICT (id) DO UPDATE SET kelas=excluded.kelas, isi=excluded.isi, sidik=excluded.sidik`)
  const barisPeta = peta.flatMap((p) => [...new Set(p.topik.map((t) => t.kelas))].map((kelas) => ({ p, kelas, id: idPeta(p.kode, kelas), topik: p.topik.filter((t) => t.kelas === kelas) })))
  const letak = new Map(barisPeta.flatMap((b) => b.topik.map((t) => [t.kode, { id: b.id, judul: t.judul }])))
  const judulAcuan = (a: string) => acuan.find((x) => x.id === a)!.judul
  for (const { p, kelas, id, topik } of barisPeta) {
    const fase = faseDariKelas(kelas)
    const cp = capaian.find((c) => c.kode === p.kode && c.capaian.some((b) => b.fase === fase))
    const butir = cp?.capaian.filter((b) => b.fase === fase) ?? []
    const aturan = struktur.filter((s) => s.jam[p.kode]?.[kelas] && s.jenjang.some((j) => p.jenjang.includes(j)))
    sql.push(
      `INSERT INTO peta (id, kode, nama, mapel, jenis, kelas, jenjang, dikurasi, jumlah, isi, capaian, jam_resmi, naskah) VALUES ${nilai(id, p.kode, p.nama, p.mapel, p.jenis, kelas, JSON.stringify(p.jenjang), Number(p.dikurasi), topik.length, JSON.stringify(topik), JSON.stringify(butir), aturan[0]?.jam[p.kode]![kelas], JSON.stringify([...(butir.length ? [cp!.acuan] : []), ...aturan.map((s) => s.acuan)].map(judulAcuan)))} ` +
        'ON CONFLICT (id) DO UPDATE SET kode=excluded.kode, nama=excluded.nama, mapel=excluded.mapel, jenis=excluded.jenis, kelas=excluded.kelas, jenjang=excluded.jenjang, dikurasi=excluded.dikurasi, jumlah=excluded.jumlah, isi=excluded.isi, capaian=excluded.capaian, jam_resmi=excluded.jam_resmi, naskah=excluded.naskah',
    )
  }
  for (const { meta, versi } of tampil) {
    const keluar = versi.filter((v) => urutVersi(v.versi, meta.versiTerbit) <= 0)
    const kini = keluar.find((v) => v.versi === meta.versiTerbit)!
    const catat = (v: string) => meta.perubahan.find((p) => p.versi === v)!
    const { isi } = kini
    const s = isi.strategi
    sql.push(
      `INSERT INTO modul (id, judul, ringkasan, mapel, kelas, fase, jenjang, pertemuan, status, versi, diperbarui, mode, pendekatan, daerah, inti, varian, cocok) VALUES ${nilai(meta.id, isi.judul, isi.ringkasan, isi.mapel, isi.kelas, isi.fase, JSON.stringify(isi.jenjang), isi.alokasi.pertemuan, meta.status, kini.versi, catat(kini.versi).tanggal, s?.mode.pilihan, JSON.stringify(s?.pendekatan ?? []), s?.konteksLokal && (s.konteksLokal.kabupaten ?? s.konteksLokal.provinsi), meta.inti, meta.varian?.nama, meta.varian?.cocok)} ` +
        'ON CONFLICT (id) DO UPDATE SET judul=excluded.judul, ringkasan=excluded.ringkasan, mapel=excluded.mapel, kelas=excluded.kelas, fase=excluded.fase, jenjang=excluded.jenjang, pertemuan=excluded.pertemuan, status=excluded.status, versi=excluded.versi, diperbarui=excluded.diperbarui, mode=excluded.mode, pendekatan=excluded.pendekatan, daerah=excluded.daerah, inti=excluded.inti, varian=excluded.varian, cocok=excluded.cocok',
    )
    for (const v of keluar) {
      const c = catat(v.versi)
      const [a, b, t] = v.versi.split('.').map(Number)
      sql.push(
        `INSERT INTO modul_versi (modul_id, versi, mayor, minor, tambalan, tanggal, catatan, penulis, peninjau, sidik, isi) VALUES ${nilai(meta.id, v.versi, a, b, t, c.tanggal, c.catatan, c.penulis, c.peninjau, v.sidik, JSON.stringify(v.isi))} ` +
          'ON CONFLICT (modul_id, versi) DO UPDATE SET tanggal=excluded.tanggal, catatan=excluded.catatan, penulis=excluded.penulis, peninjau=excluded.peninjau, sidik=excluded.sidik, isi=excluded.isi',
      )
    }
    sql.push(`DELETE FROM modul_versi WHERE modul_id=${q(meta.id)} AND versi NOT IN ${nilai(...keluar.map((v) => v.versi))}`)
    sql.push(`DELETE FROM modul_acuan WHERE modul_id=${q(meta.id)}`)
    for (const a of new Set(isi.acuan)) sql.push(`INSERT INTO modul_acuan (modul_id, acuan_id) VALUES ${nilai(meta.id, a)}`)
    sql.push(`DELETE FROM modul_topik WHERE modul_id=${q(meta.id)}`)
    for (const t of new Set(meta.topik)) sql.push(`INSERT INTO modul_topik (modul_id, topik, judul, peta_id) VALUES ${nilai(meta.id, t, letak.get(t)!.judul, letak.get(t)!.id)}`)
    sql.push(`DELETE FROM modul_riset WHERE modul_id=${q(meta.id)}`)
    for (const r of new Set(s?.riset.map((r) => r.id))) sql.push(`INSERT INTO modul_riset (modul_id, riset_id) VALUES ${nilai(meta.id, r)}`)
  }
  sql.push(tampil.length ? `DELETE FROM modul WHERE id NOT IN ${nilai(...tampil.map((m) => m.meta.id))}` : 'DELETE FROM modul')
  sql.push(acuan.length ? `DELETE FROM acuan WHERE id NOT IN ${nilai(...acuan.map((a) => a.id))}` : 'DELETE FROM acuan')
  sql.push(riset.length ? `DELETE FROM riset WHERE id NOT IN ${nilai(...riset.map((r) => r.id))}` : 'DELETE FROM riset')
  sql.push(paket.length ? `DELETE FROM ujian WHERE id NOT IN ${nilai(...paket.map((u) => u.id))}` : 'DELETE FROM ujian')
  sql.push(latihan.length ? `DELETE FROM speaking WHERE id NOT IN ${nilai(...latihan.map((s) => s.id))}` : 'DELETE FROM speaking')
  sql.push(barisPeta.length ? `DELETE FROM peta WHERE id NOT IN ${nilai(...barisPeta.map((b) => b.id))}` : 'DELETE FROM peta')
  return sql
}
