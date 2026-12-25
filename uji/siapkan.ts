import { applyD1Migrations } from 'cloudflare:test'
import type { D1Migration } from 'cloudflare:test'
import { env } from 'cloudflare:workers'
import { beforeAll } from 'vitest'

const uji = env as unknown as { DB: D1Database; UJI_MIGRASI: D1Migration[]; UJI_SINKRON: string[] }

beforeAll(async () => {
  await applyD1Migrations(uji.DB, uji.UJI_MIGRASI)
  await uji.DB.batch(uji.UJI_SINKRON.map((s) => uji.DB.prepare(s)))
})
