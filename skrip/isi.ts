import { faseDariKelas } from '../skema/daftar.ts'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import { BAGIAN_INTI, SkemaAcuan, SkemaInti, SkemaIsi, SkemaMeta, intiDari, urutVersi } from '../skema/modul.ts'
import { SkemaRiset } from '../skema/riset.ts'
import type { Riset } from '../skema/riset.ts'
import { SkemaCapaian, SkemaStruktur, ratakan } from '../skema/capaian.ts'
import type { Capaian, Struktur } from '../skema/capaian.ts'
import { SkemaPeta } from '../skema/peta.ts'
import type { Peta } from '../skema/peta.ts'
import { SkemaSpeaking } from '../skema/speaking.ts'
import type { Speaking } from '../skema/speaking.ts'
import { SkemaUjian } from '../skema/ujian.ts'
import type { Ujian } from '../skema/ujian.ts'
import { kataTerpakai } from '../skema/ucapan.ts'
import { svgTidakAman } from './visual.ts'
import type { Acuan, Inti, IsiModul, MetaModul } from '../skema/modul.ts'

export type Versi = { versi: string; isi: IsiModul; sidik: string }
export type Modul = { meta: MetaModul; versi: Versi[] }
export type Isi = { acuan: Acuan[]; modul: Modul[]; ujian: Ujian[]; riset: Riset[]; speaking: Speaking[]; peta: Peta[]; capaian: Capaian[]; struktur: Struktur }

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

  const capaian: Capaian[] = []
  const teksCp = new Map<string, { fase: string; teks: string }>()
  const folderCp = join(akar, 'capaian')
  for (const nama of existsSync(folderCp) ? readdirSync(folderCp).sort() : []) {
    if (nama.startsWith('.')) continue
    const c = baca(join(folderCp, nama), SkemaCapaian)
    if (!c) continue
    if (!petaAcuan.has(c.acuan)) salah.push(`${join(folderCp, nama)}: acuan ${c.acuan} tidak ada di acuan.json`)
    for (const b of c.capaian) {
      if (teksCp.has(b.kode)) salah.push(`${join(folderCp, nama)}: kode ${b.kode} dipakai dua kali`)
      teksCp.set(b.kode, b)
    }
    capaian.push(c)
  }
  const struktur = baca(join(akar, 'acuan/struktur.json'), SkemaStruktur) ?? []
  for (const s of struktur) if (!petaAcuan.has(s.acuan)) salah.push(`struktur.json: acuan ${s.acuan} tidak ada di acuan.json`)

  const peta: Peta[] = []
  const topik = new Map<string, { mapel: string; kelas: number; cp: string[] }>()
  const folderPeta = join(akar, 'peta')
  for (const nama of existsSync(folderPeta) ? readdirSync(folderPeta).sort() : []) {
    if (nama.startsWith('.')) continue
    const p = baca(join(folderPeta, nama), SkemaPeta)
    if (!p) continue
    if (nama !== `${p.kode.toLowerCase()}-${p.topik[0]!.kelas <= 6 ? 'dasar' : 'menengah'}.json`) salah.push(`${join(folderPeta, nama)}: nama berkas tidak cocok dengan kode dan kelasnya`)
    for (const t of p.topik) {
      if (topik.has(t.kode)) salah.push(`${join(folderPeta, nama)}: kode ${t.kode} dipakai dua kali`)
      topik.set(t.kode, { mapel: p.mapel, kelas: t.kelas, cp: t.cp ?? [] })
      for (const k of t.cp ?? []) if (teksCp.get(k)?.fase !== faseDariKelas(t.kelas)) salah.push(`${join(folderPeta, nama)}: ${t.kode} merujuk CP ${k} yang tidak ada di fasenya`)
      if (!t.cp && !t.catatan && p.jenis !== 'mulok') salah.push(`${join(folderPeta, nama)}: ${t.kode} belum tertaut ke CP`)
    }
    for (const kelas of new Set(p.topik.map((t) => t.kelas)))
      for (const s of struktur.filter((s) => s.jenjang.some((j) => p.jenjang.includes(j)))) {
        const [jam, batas] = [s.jam[p.kode]?.[kelas], s.paling[p.kode]?.[kelas]]
        const isiKelas = p.topik.filter((t) => t.kelas === kelas)
        const jumlah = (l: typeof isiKelas) => l.reduce((n, t) => n + (t.jp ?? 0), 0)
        const cocok = jumlah(isiKelas) === jam || [...new Set(isiKelas.map((t) => t.cabang))].every((c) => jumlah(isiKelas.filter((t) => t.cabang === c)) === jam)
        if (jam && !cocok) salah.push(`${join(folderPeta, nama)}: jam kelas ${kelas} berjumlah ${jumlah(isiKelas)}, padahal struktur kurikulum menulis ${jam}`)
        if (batas && jumlah(isiKelas) > batas) salah.push(`${join(folderPeta, nama)}: jam kelas ${kelas} melebihi batas ${batas}`)
      }
    peta.push(p)
  }

  const inti = new Map<string, Inti>()
  const folderInti = join(akar, 'inti')
  for (const nama of existsSync(folderInti) ? readdirSync(folderInti).sort() : []) {
    if (nama.startsWith('.')) continue
    const x = baca(join(folderInti, nama), SkemaInti)
    if (!x) continue
    if (nama !== `${x.id}.json`) salah.push(`${join(folderInti, nama)}: nama berkas berbeda dari id ${x.id}`)
    inti.set(x.id, x)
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
      const kodeCp = isi.perencanaan.kodeCapaian
      if (kodeCp) {
        const boleh = new Set(meta.topik.flatMap((k) => topik.get(k)?.cp ?? []))
        const fase = [...teksCp].filter(([k]) => kodeCp.includes(k)).map(([, c]) => ratakan(c.teks))
        for (const k of kodeCp) if (!teksCp.has(k) || (boleh.size > 0 && !boleh.has(k) && !k.startsWith([...boleh][0]!.replace(/\d{2}$/, '')))) salah.push(`${berkas}: CP ${k} bukan milik topik modul ini`)
        for (const bagian of isi.perencanaan.capaian.split(/[;\n]/).map((x) => ratakan(x).replace(/\.$/, '')).filter(Boolean))
          if (!fase.some((x) => x.includes(bagian))) salah.push(`${berkas}: capaian "${bagian.slice(0, 60)}" bukan kutipan dari naskah CP`)
      }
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

    const x = meta.inti ? inti.get(meta.inti) : undefined
    if (meta.inti && !x) salah.push(`${folder}: inti ${meta.inti} tidak ada di isi/inti`)
    // Versi lama boleh memakai inti lama. Yang dicocokkan hanya versi terakhir.
    const akhir = versi.at(-1)
    if (x && akhir)
      for (const [k, sebutan] of Object.entries(BAGIAN_INTI) as [keyof typeof BAGIAN_INTI, string][])
        if (JSON.stringify(intiDari(akhir.isi)[k]) !== JSON.stringify(x[k])) salah.push(`${folder}: ${sebutan} di versi ${akhir.versi} berbeda dari isi/inti/${x.id}.json`)
    if (x) for (const lain of modul) {
      if (lain.meta.inti !== x.id) continue
      if (lain.meta.varian!.nama === meta.varian!.nama) salah.push(`${folder}: nama pendekatan "${meta.varian!.nama}" sudah dipakai ${lain.meta.id}`)
      if ([...lain.meta.topik].sort().join() !== [...meta.topik].sort().join()) salah.push(`${folder}: topiknya berbeda dari ${lain.meta.id}, padahal intinya sama`)
    }

    const terbit = versi.find((v) => v.versi === meta.versiTerbit)
    if (terbit && meta.status === 'terbit' && !terbit.isi.perencanaan.kodeCapaian && meta.topik.some((k) => topik.get(k)?.cp.length)) salah.push(`${folder}: modul terbit harus mengutip CP resmi dan mengisi kodeCapaian`)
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
    for (const { gambar: g } of u.rujukan) if (g && !existsSync(join(folderBahan, g.berkas))) salah.push(`${berkas}: gambar ${g.berkas} tidak ada di ${folderBahan}`)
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
  return { acuan, modul, ujian, riset, speaking, peta, capaian, struktur }
}
