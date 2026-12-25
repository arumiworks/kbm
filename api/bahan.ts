import { AwsClient } from 'aws4fetch'
import { alamatB2 } from '../skema/b2.ts'

export type RahasiaB2 = { BACKBLAZE_ENDPOINT?: string; BACKBLAZE_BUCKETNAME?: string; BACKBLAZE_KEYID?: string; BACKBLAZE_APPLICATIONKEY?: string }

const JENIS: Record<string, string> = { webp: 'image/webp', svg: 'image/svg+xml' }

/** Mengambil gambar dari bucket B2 privat. Kuncinya tetap di Workers. */
export async function ambilBahan(berkas: string, b2: RahasiaB2): Promise<Response> {
  const jenis = JENIS[berkas.match(/^[a-z0-9-]+\.(webp|svg)$/)?.[1] ?? '']
  if (!jenis) return Response.json({ pesan: 'Gambar ini tidak ada.' }, { status: 404 })
  if (!b2.BACKBLAZE_ENDPOINT || !b2.BACKBLAZE_BUCKETNAME || !b2.BACKBLAZE_KEYID || !b2.BACKBLAZE_APPLICATIONKEY)
    return Response.json({ pesan: 'Penyimpanan gambar belum disiapkan.' }, { status: 503 })

  const { host, wilayah } = alamatB2(b2.BACKBLAZE_ENDPOINT)
  const aws = new AwsClient({ accessKeyId: b2.BACKBLAZE_KEYID.trim(), secretAccessKey: b2.BACKBLAZE_APPLICATIONKEY.trim(), service: 's3', region: wilayah })
  const r = await fetch(await aws.sign(`https://${host}/${b2.BACKBLAZE_BUCKETNAME.trim()}/${berkas}`))
  if (!r.ok) {
    if (r.status === 404) return Response.json({ pesan: 'Gambar ini tidak ada.' }, { status: 404 })
    console.error(`B2 menjawab ${r.status} untuk ${berkas}`)
    return Response.json({ pesan: 'Gambar belum bisa dimuat. Coba lagi sebentar lagi.' }, { status: 502 })
  }
  return new Response(r.body, {
    headers: {
      'Content-Type': jenis,
      // Nama berkas tidak pernah dipakai ulang untuk isi lain, jadi boleh disimpan setahun.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      // Mencegah skrip di dalam SVG berjalan saat berkasnya dibuka langsung.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
}
