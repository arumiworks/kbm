import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'
import { bacaIsi } from './skrip/isi.ts'
import { buatSql } from './skrip/sql.ts'

export default defineConfig(async () => {
  const migrasi = await readD1Migrations('migrasi')
  const sinkron = buatSql(bacaIsi('isi'))
  return {
    test: {
      projects: [
        {
          plugins: [
            cloudflareTest({
              // AI diganti tiruan di uji, jadi tidak butuh akun Cloudflare.
              remoteBindings: false,
              wrangler: { configPath: './wrangler.jsonc' },
              miniflare: { bindings: { UJI_MIGRASI: migrasi, UJI_SINKRON: sinkron } },
            }),
          ],
          test: { name: 'api', include: ['uji/api.test.ts'], setupFiles: ['uji/siapkan.ts'] },
        },
        { test: { name: 'isi', include: ['uji/isi.test.ts', 'uji/rencana.test.ts', 'uji/tampil.test.ts', 'uji/word.test.ts'] } },
        { test: { name: 'web', include: ['uji/web.test.tsx'] } },
      ],
    },
  }
})
