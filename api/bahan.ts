import { AwsClient } from 'aws4fetch'

export type RahasiaB2 = { B2_ENDPOINT?: string; B2_BUCKET?: string; B2_KEY_ID?: string; B2_APP_KEY?: string }

const JENIS: Record<string, string> = { webp: 'image/webp', svg: 'image/svg+xml' }

/** Mengambil gambar dari bucket B2 privat. Kuncinya tetap di Workers. */
export async function ambilBahan(berkas: string, b2: RahasiaB2): Promise<Response> {
  const jenis = JENIS[berkas.match(/^[a-z0-9-]+\.(webp|svg)$/)?.[1] ?? '']
  if (!jenis) return Response.json({ pesan: 'Gambar ini tidak ada.' }, { status: 404 })
  if (!b2.B2_ENDPOINT || !b2.B2_BUCKET || !b2.B2_KEY_ID || !b2.B2_APP_KEY)
    return Response.json({ pesan: 'Penyimpanan gambar belum disiapkan.' }, { status: 503 })

  const aws = new AwsClient({ accessKeyId: b2.B2_KEY_ID, secretAccessKey: b2.B2_APP_KEY, service: 's3', region: b2.B2_ENDPOINT.split('.')[1] })
  const r = await fetch(await aws.sign(`https://${b2.B2_ENDPOINT}/${b2.B2_BUCKET}/${berkas}`))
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
