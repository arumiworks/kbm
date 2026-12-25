/** Menjalankan API (wrangler, 8787) dan halaman (vite, 5173) bersamaan. */
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'

mkdirSync('dist', { recursive: true })
const anak = [['wrangler', 'dev', '--port', '8787'], ['vite']].map((a) => spawn('npx', a, { stdio: 'inherit' }))
const berhenti = () => anak.forEach((a) => a.kill())
for (const a of anak) a.on('exit', (kode) => { berhenti(); process.exitCode ||= kode ?? 0 })
process.on('SIGINT', berhenti)
process.on('SIGTERM', berhenti)
