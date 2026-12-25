/**
 * Menyalin daftar topik dari data kurikulum Sigrak ke isi/peta.
 * Pakai: node skrip/impor-peta.ts <folder docs/data/curriculum>
 * Hanya topik, tujuan, dan alokasi jam yang disalin, sesuai izin pemiliknya pada 26 Desember 2026.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { KodeMapel } from '../skema/daftar.ts'
import type { Peta } from '../skema/peta.ts'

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
      })),
    }
    const berkas = `isi/peta/${s.code.toLowerCase()}-${dasar ? 'dasar' : 'menengah'}.json`
    writeFileSync(berkas, JSON.stringify(peta, null, 1) + '\n')
    console.log(`${berkas}: ${peta.topik.length} topik`)
  }
}
