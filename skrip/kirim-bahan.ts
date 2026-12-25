/** Mengirim gambar baru dari isi/bahan ke bucket B2. Gambar yang sudah ada dilewati. */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { AwsClient } from 'aws4fetch'
import { alamatB2 } from '../skema/b2.ts'

type Konfig = { endpoint: string; bucket: string; keyId: string; appKey: string }

export async function kirimBahan(folder: string, k: Konfig, kirim: typeof fetch = fetch) {
  const { host, wilayah } = alamatB2(k.endpoint)
  const aws = new AwsClient({ accessKeyId: k.keyId.trim(), secretAccessKey: k.appKey.trim(), service: 's3', region: wilayah })
  const alamat = `https://${host}/${k.bucket.trim()}`
  const minta = async (url: string, opsi?: RequestInit) => {
    const r = await kirim(await aws.sign(url, opsi))
    if (!r.ok) throw new Error(`B2 menjawab ${r.status} untuk ${opsi?.method ?? 'GET'} ${new URL(url).pathname}: ${(await r.text()).slice(0, 300)}`)
    return r
  }

  const ada = new Set<string>()
  let lanjut: string | undefined
  do {
    const xml = await (await minta(`${alamat}?list-type=2${lanjut ? `&continuation-token=${encodeURIComponent(lanjut)}` : ''}`)).text()
    for (const [, kunci] of xml.matchAll(/<Key>([^<]+)<\/Key>/g)) ada.add(kunci!)
    lanjut = xml.match(/<NextContinuationToken>([^<]+)</)?.[1]
  } while (lanjut)

  const baru = readdirSync(folder).filter((n) => /\.(webp|svg)$/.test(n) && !ada.has(n))
  for (const nama of baru)
    await minta(`${alamat}/${nama}`, {
      method: 'PUT',
      body: readFileSync(join(folder, nama)),
      headers: { 'Content-Type': nama.endsWith('.svg') ? 'image/svg+xml' : 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
    })
  return baru
}

if (import.meta.main) {
  const { BACKBLAZE_ENDPOINT, BACKBLAZE_BUCKETNAME, BACKBLAZE_KEYID, BACKBLAZE_APPLICATIONKEY } = process.env
  if (!BACKBLAZE_ENDPOINT || !BACKBLAZE_BUCKETNAME || !BACKBLAZE_KEYID || !BACKBLAZE_APPLICATIONKEY) throw new Error('Isi BACKBLAZE_ENDPOINT, BACKBLAZE_BUCKETNAME, BACKBLAZE_KEYID, dan BACKBLAZE_APPLICATIONKEY dulu')
  const baru = await kirimBahan('isi/bahan', { endpoint: BACKBLAZE_ENDPOINT, bucket: BACKBLAZE_BUCKETNAME, keyId: BACKBLAZE_KEYID, appKey: BACKBLAZE_APPLICATIONKEY })
  console.log(baru.length ? `Terkirim: ${baru.join(', ')}` : 'Tidak ada gambar baru.')
}
