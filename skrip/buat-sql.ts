import { writeFileSync } from 'node:fs'
import { bacaIsi } from './isi.ts'
import { buatSql } from './sql.ts'

const isi = bacaIsi('isi')
writeFileSync('.sinkron.sql', buatSql(isi).join(';\n') + ';\n')
console.log(`${isi.modul.length} modul siap dikirim ke D1.`)
