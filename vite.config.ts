import { createReadStream, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

/** Di komputer sendiri, gambar dibaca langsung dari isi/bahan tanpa B2. */
const bahanLokal: Plugin = {
  name: 'bahan-lokal',
  configureServer(server) {
    server.middlewares.use('/bahan', (req, res, lanjut) => {
      const berkas = join('isi/bahan', basename(req.url?.split('?')[0] ?? ''))
      if (!/\.(webp|svg)$/.test(berkas) || !existsSync(berkas)) return lanjut()
      res.setHeader('Content-Type', berkas.endsWith('.svg') ? 'image/svg+xml' : 'image/webp')
      createReadStream(berkas).pipe(res)
    })
  },
}

export default defineConfig({
  publicDir: 'web/public',
  plugins: [react(), bahanLokal],
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
})
