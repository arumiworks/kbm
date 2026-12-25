/** Versi yang sudah terbit tidak boleh diubah atau dihapus. Pakai: node skrip/cek-versi.ts <commit pembanding> */
import { execFileSync } from 'node:child_process'
import { urutVersi } from '../skema/modul.ts'

const dasar = process.argv[2] ?? 'origin/main'
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
const metaDi = (ref: string, id: string): { status: string; versiTerbit: string } | undefined => {
  try {
    return JSON.parse(git('show', `${ref}:isi/modul/${id}/modul.json`))
  } catch {
    return undefined
  }
}
const terkunci = (m?: { status: string }) => !!m && !['draf', 'contoh'].includes(m.status)

const salah: string[] = []
const ubah = git('diff', '--no-renames', '--name-status', `${dasar}...HEAD`, '--', 'isi/modul').split('\n').filter(Boolean)
const tersentuh = new Set<string>()
for (const baris of git('diff', '--no-renames', '--name-status', `${dasar}...HEAD`, '--', 'isi/bahan').split('\n').filter(Boolean)) {
  const [jenis, berkas] = baris.split('\t')
  if (jenis !== 'A') salah.push(`${berkas}: gambar lama tidak boleh diganti atau dihapus. Tambahkan dengan nama baru.`)
}
for (const baris of ubah) {
  const [jenis = '', berkas = ''] = baris.split('\t')
  const cocok = berkas.match(/^isi\/modul\/([^/]+)\/(?:versi\/(.+)\.json)?/)
  if (!cocok) continue
  const id = cocok[1]!
  tersentuh.add(id)
  const lama = metaDi(dasar, id)
  if (cocok[2] && jenis !== 'A' && lama && terkunci(lama) && urutVersi(cocok[2], lama.versiTerbit) <= 0)
    salah.push(`${berkas}: versi ini sudah terbit. Buat versi baru dengan npm run modul:naik.`)
}
for (const id of tersentuh) {
  const [lama, baru] = [metaDi(dasar, id), metaDi('HEAD', id)]
  if (!lama || !terkunci(lama)) continue
  if (!baru) salah.push(`${id}: modul yang sudah terbit tidak boleh dihapus. Ubah statusnya menjadi arsip.`)
  else if (!terkunci(baru)) salah.push(`${id}: status tidak boleh kembali menjadi ${baru.status}.`)
  else if (urutVersi(baru.versiTerbit, lama.versiTerbit) < 0) salah.push(`${id}: versiTerbit tidak boleh turun.`)
}
if (salah.length) {
  console.error('Ada versi terbit yang berubah:\n' + salah.map((s) => `  ${s}`).join('\n'))
  process.exit(1)
}
console.log(`Versi terbit aman, ${tersentuh.size} modul diperiksa terhadap ${dasar}.`)
