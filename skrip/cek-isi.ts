import { IsiSalah, bacaIsi } from './isi.ts'

try {
  const { modul, acuan } = bacaIsi('isi')
  console.log(`${modul.length} modul dan ${acuan.length} acuan lolos pemeriksaan.`)
  for (const m of modul) console.log(`  ${m.meta.id} ${m.meta.versiTerbit} (${m.meta.status})`)
} catch (e) {
  if (!(e instanceof IsiSalah)) throw e
  console.error(e.message)
  process.exit(1)
}
