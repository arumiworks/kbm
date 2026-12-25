/**
 * Menyalin daftar topik dan teks Capaian Pembelajaran dari data kurikulum Sigrak ke isi/peta dan isi/capaian,
 * lalu menautkan setiap topik ke capaiannya.
 * Pakai: node skrip/impor-peta.ts <folder docs/data/curriculum>
 * Yang disalin hanya topik, tujuan, alokasi jam, teks CP, dan kecocokannya, sesuai izin pemiliknya pada 26 Desember 2026.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { KodeMapel } from '../skema/daftar.ts'
import { ratakan } from '../skema/capaian.ts'
import type { Capaian } from '../skema/capaian.ts'
import type { Peta } from '../skema/peta.ts'
import { CATATAN_CP } from './catatan-cp.ts'

const MAPEL_SIGRAK: Record<string, KodeMapel> = {
  PP: 'pancasila', BIN: 'bindo', MTK: 'mat', IPAS: 'ipas', IPA: 'ipa', IPS: 'ips', BIG: 'bing', PJOK: 'pjok', SB: 'seni', PKY: 'seni', INF: 'informatika', KKA: 'kka',
  PAI: 'agama', PAKR: 'agama', PAKT: 'agama', PAH: 'agama', PAB: 'agama', PAKH: 'agama',
  QH: 'quran', AA: 'akidah', FIK: 'fikih', SKI: 'ski', BAR: 'arab', BJW: 'mulok', SSD: 'mulok', KTB: 'mulok',
}
const JENIS = { compulsory: 'wajib', elective: 'pilihan', local_content: 'mulok' } as const
const folder = process.argv[2]
if (!folder) throw new Error('Pakai: node skrip/impor-peta.ts <folder docs/data/curriculum>')
const baca = (nama: string) => JSON.parse(readFileSync(join(folder, nama), 'utf8'))
const katalog = new Map<string, { name: string; kind: keyof typeof JENIS; levels: Peta['jenjang'] }>(baca('subjects.json').subjects.map((s: { code: string }) => [s.code, s]))
mkdirSync('isi/peta', { recursive: true })
mkdirSync('isi/capaian', { recursive: true })

/** Berkas CP di Sigrak: awal kode untuk yang belum berkode, acuannya di sini, dan nama kunci mata pelajarannya. */
const UMUM = 'cp-046-2025', AGAMA = 'cp-agama-020-2026', MADRASAH = 'cp-madrasah-9941-2025'
const KUNCI: Record<string, string> = {
  islam: 'PAI', kristen: 'PAKR', katolik: 'PAKT', hindu: 'PAH', buddha: 'PAB', khonghucu: 'PAKH',
  alquran_hadis: 'QH', akidah_akhlak: 'AA', fikih: 'FIK', ski: 'SKI', bahasa_arab: 'BAR',
}
type Butir = Capaian['capaian'][number] & { kodeElemen?: string }
const resmi = new Map<string, { nama: string; acuan: string; butir: Butir[] }>()
const rapi = (t: string) => t.replace(/[ \t]+/g, ' ').trim()
for (const [berkas, acuan, dasar] of [
  ['cp-umum-sd-bskap-046-2025', UMUM, true], ['cp-umum-smp-bskap-046-2025', UMUM, false],
  ['cp-pendidikan-agama-sd-bkpdm-020-2026', AGAMA, true], ['cp-pendidikan-agama-smp-bkpdm-020-2026', AGAMA, false],
  ['cp-pai-bahasa-arab-mi-sk-dirjen-9941-2025', MADRASAH, true], ['cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025', MADRASAH, false],
] as const) {
  const d = baca(`${berkas}.json`)
  for (const s of d.subjects ?? d.religions) {
    const kode = s.subject_code ?? KUNCI[s.key]
    if (!kode) throw new Error(`${berkas}: ${s.key} belum punya padanan`)
    const cabang = s.cp_key && s.cp_key !== kode ? (s.subject_name as string) : undefined
    const id = `${kode.toLowerCase()}-${dasar ? 'dasar' : 'menengah'}`
    const isi = resmi.get(id) ?? { nama: cabang ? (kode === 'PKY' ? 'Prakarya' : 'Seni dan Budaya') : (s.subject_name ?? s.name), acuan, butir: [] as Butir[] }
    for (const p of s.phases)
      p.outcomes.filter((o: any) => o.text).forEach((o: any, i: number) => isi.butir.push({
        kode: o.code ?? `${d.version_code}-${kode}-${p.phase}-${String(i + 1).padStart(2, '0')}`, fase: p.phase, ...(cabang && { cabang }),
        elemen: o.element, ...(o.sub_element && { subelemen: o.sub_element }), teks: rapi(o.text), kodeElemen: o.element_code,
      }))
    resmi.set(id, isi)
  }
}
for (const [id, c] of resmi)
  writeFileSync(`isi/capaian/${id}.json`, JSON.stringify({ kode: id.split('-')[0]!.toUpperCase(), nama: c.nama, acuan: c.acuan, capaian: c.butir.map(({ kodeElemen: _, ...b }) => b) }, null, 1) + '\n')

/** Mencari CP sebuah topik: kode langsung, lalu kode elemen, lalu kutipan teksnya, lalu nama elemennya. */
function cariCp(id: string, t: any): string[] {
  if (t.cp_outcome_codes?.length) return t.cp_outcome_codes
  const fase = resmi.get(id)?.butir.filter((b) => b.fase === t.phase) ?? []
  if (t.element_codes?.length) return fase.filter((b) => (t.element_codes as string[]).includes(b.kodeElemen ?? '') || (!b.kodeElemen && namaElemen(t).includes(ratakan(b.elemen)))).map((b) => b.kode)
  const kutipan = ratakan(t.cp_text ?? '')
  const persis = fase.filter((b) => kutipan.includes(ratakan(b.teks)) || (kutipan.length > 40 && ratakan(b.teks).includes(kutipan)))
  return (persis.length ? persis : fase.filter((b) => namaElemen(t).includes(ratakan(b.elemen)) && (!t.sub_element || !b.subelemen || ratakan(b.subelemen) === ratakan(t.sub_element)))).map((b) => b.kode)
}
const namaElemen = (t: any): string[] => String(t.element ?? '').split(';').map(ratakan)
const tanpaCp: string[] = []
const tautan = (id: string, t: any): Pick<Peta['topik'][number], 'cp' | 'catatan'> => {
  const cp = cariCp(id, t)
  const catatan = CATATAN_CP[t.code] ?? (id === 'big-dasar' && t.phase === 'A' ? CATATAN_CP['BIG-A'] : undefined)
  if (!cp.length && !catatan && resmi.has(id)) tanpaCp.push(t.code)
  return { ...(cp.length && { cp }), ...(catatan && { catatan }) }
}
for (const nama of readdirSync(folder).filter((n) => /^sigrak-.+\.json$/.test(n)).sort()) {
  const d = baca(nama)
  for (const s of d.subjects) {
    const k = katalog.get(s.code)
    const mapel = MAPEL_SIGRAK[s.code]
    if (!k || !mapel) throw new Error(`${nama}: mata pelajaran ${s.code} belum punya padanan`)
    const dasar = s.topics[0].grade <= 6
    const peta: Peta = {
      kode: s.code, nama: s.code === 'SB' && !dasar ? 'Seni dan Budaya' : k.name, mapel, jenis: JENIS[k.kind],
      jenjang: k.levels.filter((j) => (dasar ? j === 'sd' || j === 'mi' : j === 'smp' || j === 'mts')),
      dikurasi: s.curation?.status === 'curated', sumber: d.version_code,
      topik: s.topics.map((t: any) => ({
        kode: t.code, kelas: t.grade, semester: t.semester, urutan: t.order_in_semester, judul: t.title.trim(),
        ...(t.extras?.art_branch && { cabang: t.extras.art_branch }), ...(t.jp_total != null && { jp: t.jp_total }),
        tujuan: t.learning_objectives.map((o: { text: string }) => o.text.trim()),
        ...tautan(`${s.code.toLowerCase()}-${dasar ? 'dasar' : 'menengah'}`, t),
      })),
    }
    const berkas = `isi/peta/${s.code.toLowerCase()}-${dasar ? 'dasar' : 'menengah'}.json`
    writeFileSync(berkas, JSON.stringify(peta, null, 1) + '\n')
    console.log(`${berkas}: ${peta.topik.length} topik`)
  }
}
if (tanpaCp.length) console.log(`Belum tertaut ke CP: ${tanpaCp.join(', ')}`)
