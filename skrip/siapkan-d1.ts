/** Dipakai saat penerbitan: mencari atau membuat database D1, lalu menulis id-nya ke wrangler.jsonc. */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const NAMA = process.env.NAMA_D1 ?? 'pusat-modul'
const wrangler = (...a: string[]) => execFileSync('npx', ['wrangler', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const cari = () => {
  const teks = wrangler('d1', 'list', '--json')
  const daftar: { name: string; uuid: string }[] = JSON.parse(teks.slice(teks.indexOf('[')))
  return daftar.find((d) => d.name === NAMA)?.uuid
}
let id = cari()
if (!id) {
  wrangler('d1', 'create', NAMA, '--location', 'apac')
  id = cari()
}
if (!id) throw new Error('Database D1 tidak ditemukan setelah dibuat')
writeFileSync(
  'wrangler.jsonc',
  readFileSync('wrangler.jsonc', 'utf8').replace(/("database_id":\s*")[^"]*"/, `$1${id}"`).replace(/("database_name":\s*")[^"]*"/, `$1${NAMA}"`),
)
console.log(`D1 ${NAMA} siap.`)
