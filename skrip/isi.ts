import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import { SkemaAcuan, SkemaIsi, SkemaMeta, urutVersi } from '../skema/modul.ts'
import { SkemaRiset } from '../skema/riset.ts'
import type { Riset } from '../skema/riset.ts'
import { SkemaPeta } from '../skema/peta.ts'
import type { Peta } from '../skema/peta.ts'
import { SkemaSpeaking } from '../skema/speaking.ts'
import type { Speaking } from '../skema/speaking.ts'
import { SkemaUjian } from '../skema/ujian.ts'
import type { Ujian } from '../skema/ujian.ts'
import { kataTerpakai } from '../skema/ucapan.ts'
import { svgTidakAman } from './visual.ts'
import type { Acuan, IsiModul, MetaModul } from '../skema/modul.ts'

export type Versi = { versi: string; isi: IsiModul; sidik: string }
export type Modul = { meta: MetaModul; versi: Versi[] }
export type Isi = { acuan: Acuan[]; modul: Modul[]; ujian: Ujian[]; riset: Riset[]; speaking: Speaking[]; peta: Peta[] }

export class IsiSalah extends Error {
  readonly daftar: string[]
  constructor(daftar: string[]) {
    super(`Ada ${daftar.length} masalah di folder isi:\n` + daftar.map((d) => `  ${d}`).join('\n'))
    this.daftar = daftar
  }
}

export const BATAS_GAMBAR = 200 * 1024
export const BATAS_GERAK = 1536 * 1024
const BATAS_ISI = 90 * 1024 // satu perintah SQL D1 paling besar 100 KB

/** Membaca dan memeriksa seluruh folder isi. Melempar IsiSalah berisi semua masalah sekaligus. */
export function bacaIsi(akar: string): Isi {
  const folderBahan = join(akar, 'bahan')
  const salah: string[] = []
  const baca = <S extends z.ZodType>(berkas: string, skema: S): z.output<S> | undefined => {
    if (!existsSync(berkas)) return void salah.push(`${berkas}: berkas tidak ada`)
    let data: unknown
    try {
      data = JSON.parse(readFileSync(berkas, 'utf8'))
    } catch (e) {
      return void salah.push(`${berkas}: JSON rusak, ${(e as Error).message}`)
    }
    const hasil = skema.safeParse(data)
    if (hasil.success) return hasil.data
    for (const i of hasil.error.issues) salah.push(`${berkas}: ${i.path.join('.') || 'isi'}: ${i.message}`)
  }

  const acuan = baca(join(akar, 'acuan/acuan.json'), SkemaAcuan) ?? []
  const petaAcuan = new Map(acuan.map((a) => [a.id, a]))
  for (const a of acuan)
    if (a.digantikanOleh && !petaAcuan.has(a.digantikanOleh)) salah.push(`acuan ${a.id}: pengganti ${a.digantikanOleh} tidak ada`)

  const riset: Riset[] = []
  const folderRiset = join(akar, 'riset/artikel')
  for (const nama of existsSync(folderRiset) ? readdirSync(folderRiset).sort() : []) {
    if (nama.startsWith('.')) continue
    const r = baca(join(folderRiset, nama), SkemaRiset)
    if (!r) continue
    if (nama !== `${r.id}.json`) salah.push(`${join(folderRiset, nama)}: nama berkas berbeda dari id ${r.id}`)
    if (r.doi && riset.some((x) => x.doi?.toLowerCase() === r.doi!.toLowerCase())) salah.push(`${join(folderRiset, nama)}: DOI ini sudah dicatat`)
    riset.push(r)
  }

  for (const nama of existsSync(folderBahan) ? readdirSync(folderBahan) : []) {
    if (nama.startsWith('.')) continue
    const berkas = join(folderBahan, nama)
    const data = readFileSync(berkas)
    if (!/^[a-z0-9-]+\.(webp|svg)$/.test(nama)) salah.push(`${berkas}: pakai .webp atau .svg dengan nama huruf kecil`)
    else if (nama.endsWith('.webp')) {
      if (data.toString('latin1', 8, 12) !== 'WEBP') salah.push(`${berkas}: isinya bukan webp`)
    } else {
      const bahaya = svgTidakAman(data.toString())
      if (bahaya) salah.push(`${berkas}: ${bahaya}`)
    }
    const gerak = /-gerak\.\w+$/.test(nama)
    if (data.length > (gerak ? BATAS_GERAK : BATAS_GAMBAR)) salah.push(`${berkas}: lebih dari ${gerak ? '1,5 MB' : '200 KB'}, kecilkan dulu`)
  }

  const peta: Peta[] = []
  const topik = new Map<string, { mapel: string; kelas: number }>()
  const folderPeta = join(akar, 'peta')
  for (const nama of existsSync(folderPeta) ? readdirSync(folderPeta).sort() : []) {
    if (nama.startsWith('.')) continue
    const p = baca(join(folderPeta, nama), SkemaPeta)
    if (!p) continue
    if (nama !== `${p.kode.toLowerCase()}-${p.topik[0]!.kelas <= 6 ? 'dasar' : 'menengah'}.json`) salah.push(`${join(folderPeta, nama)}: nama berkas tidak cocok dengan kode dan kelasnya`)
    for (const t of p.topik) {
      if (topik.has(t.kode)) salah.push(`${join(folderPeta, nama)}: kode ${t.kode} dipakai dua kali`)
      topik.set(t.kode, { mapel: p.mapel, kelas: t.kelas })
    }
    peta.push(p)
  }

  const modul: Modul[] = []
  const akarModul = join(akar, 'modul')
  for (const id of existsSync(akarModul) ? readdirSync(akarModul).sort() : []) {
    const folder = join(akarModul, id)
    if (!statSync(folder).isDirectory()) continue
    const meta = baca(join(folder, 'modul.json'), SkemaMeta)
    if (!meta) continue
    if (meta.id !== id) salah.push(`${folder}: id di modul.json (${meta.id}) berbeda dari nama folder`)

    for (const kode of meta.topik) {
      const t = topik.get(kode)
      if (!t) salah.push(`${folder}: topik ${kode} tidak ada di isi/peta`)
      else if (!id.startsWith(`${t.mapel}-`) || id.split('-')[2] !== String(t.kelas)) salah.push(`${folder}: topik ${kode} untuk ${t.mapel} kelas ${t.kelas}`)
    }

    const versi: Versi[] = []
    const folderVersi = join(folder, 'versi')
    for (const nama of existsSync(folderVersi) ? readdirSync(folderVersi) : []) {
      const berkas = join(folderVersi, nama)
      const isi = baca(berkas, SkemaIsi)
      if (!isi) continue
      const nomor = nama.replace(/\.json$/, '')
      const json = JSON.stringify(isi)
      if (Buffer.byteLength(json) > BATAS_ISI) salah.push(`${berkas}: isi lebih dari 90 KB, pecah menjadi dua modul`)
      if (!id.startsWith(`${isi.mapel}-${isi.fase.toLowerCase()}-${isi.kelas}-`)) salah.push(`${berkas}: mapel, fase, atau kelas tidak cocok dengan id ${id}`)
      if (!meta.perubahan.some((p) => p.versi === nomor)) salah.push(`${berkas}: versi ${nomor} belum punya catatan di modul.json`)
      for (const a of isi.acuan) if (!petaAcuan.has(a)) salah.push(`${berkas}: acuan ${a} tidak ada di acuan.json`)
      for (const r of isi.strategi?.riset ?? []) if (!riset.some((x) => x.id === r.id)) salah.push(`${berkas}: riset ${r.id} tidak ada di ${folderRiset}`)
      for (const g of isi.gambar) {
        for (const n of [g.berkas, ...(g.gerak ? [g.gerak] : [])]) if (!existsSync(join(folderBahan, n))) salah.push(`${berkas}: gambar ${n} tidak ada di ${folderBahan}`)
      }
      versi.push({ versi: nomor, isi, sidik: createHash('sha256').update(json).digest('hex') })
    }
    versi.sort((a, b) => urutVersi(a.versi, b.versi))
    for (const p of meta.perubahan) if (!versi.some((v) => v.versi === p.versi)) salah.push(`${folder}: berkas versi ${p.versi} tidak ada atau belum benar`)

    versi.forEach((kini, i) => {
      const lama = versi[i - 1]
      if (!lama) return
      const inti = (v: Versi) => JSON.stringify([v.isi.perencanaan.tujuan, v.isi.perencanaan.capaian, [...v.isi.acuan].sort()])
      if (inti(kini) !== inti(lama) && kini.versi.split('.')[0] === lama.versi.split('.')[0])
        salah.push(`${folder}: capaian, tujuan, atau acuan berubah di ${kini.versi}, jadi angka pertama harus naik`)
    })

    const terbit = versi.find((v) => v.versi === meta.versiTerbit)
    if (terbit && meta.status === 'terbit')
      for (const a of terbit.isi.acuan)
        if (petaAcuan.get(a)?.digantikanOleh) salah.push(`${folder}: acuan ${a} sudah diganti, ubah status menjadi perlu_ditinjau`)
    modul.push({ meta, versi })
  }
  const ujian: Ujian[] = []
  const folderUjian = join(akar, 'ujian')
  for (const nama of existsSync(folderUjian) ? readdirSync(folderUjian).sort() : []) {
    if (nama.startsWith('.')) continue
    const berkas = join(folderUjian, nama)
    const u = baca(berkas, SkemaUjian)
    if (!u) continue
    if (nama !== `${u.id}.json`) salah.push(`${berkas}: nama berkas berbeda dari id ${u.id}`)
    for (const id of u.modul) if (!modul.some((m) => m.meta.id === id)) salah.push(`${berkas}: modul ${id} tidak ada`)
    ujian.push(u)
  }
  const speaking: Speaking[] = []
  const folderSpeaking = join(akar, 'speaking')
  for (const nama of existsSync(folderSpeaking) ? readdirSync(folderSpeaking).sort() : []) {
    if (nama.startsWith('.')) continue
    const berkas = join(folderSpeaking, nama)
    const s = baca(berkas, SkemaSpeaking)
    if (!s) continue
    if (nama !== `${s.id}.json`) salah.push(`${berkas}: nama berkas berbeda dari id ${s.id}`)
    for (const id of s.riset) if (!riset.some((x) => x.id === id)) salah.push(`${berkas}: riset ${id} tidak ada`)
    // Contoh jawaban harus memakai kata bantunya sendiri.
    s.jawab.forEach((j, i) => {
      if (kataTerpakai(j.petunjuk, j.contoh).length < j.petunjuk.length) salah.push(`${berkas}: jawab.${i}.contoh: belum memakai semua kata bantu`)
    })
    speaking.push(s)
  }
  if (salah.length) throw new IsiSalah(salah)
  return { acuan, modul, ujian, riset, speaking, peta }
}
