# Arsitektur

```
isi/ (GitHub) -> pemeriksaan -> D1 -> Hono di Workers -> halaman React
                                                      -> aplikasi ekosistem sekolah
isi/bahan/ (GitHub) -> B2 privat -> Hono di Workers -> /bahan/<berkas>
```

| Folder | Isinya |
|---|---|
| `isi/modul/<id>/` | `modul.json` berisi status dan catatan perubahan. `versi/<nomor>.json` berisi modulnya |
| `isi/acuan/` | Capaian dan peraturan |
| `isi/ujian/` | Paket soal ujian dan kuncinya |
| `isi/bahan/` | Gambar modul |
| `skema/` | Bentuk data, dipakai semua bagian |
| `api/` | API Hono |
| `web/` | Halaman React |
| `skrip/` | Pemeriksaan, pembuatan modul, dan pengiriman ke D1 |
| `migrasi/` | Tabel D1 |
| `uji/` | Uji API, isi, dan halaman |

## Keputusan

- **GitHub sebagai sumber isi.** Agent dan guru bekerja lewat pull request, jadi setiap perubahan punya riwayat dan peninjau. D1 bisa dibuat ulang kapan saja dari folder `isi/`, sehingga tidak perlu cadangan sendiri.
- **D1 untuk pencarian dan API.** Setiap penerbitan menyamakan D1 dengan `isi/`. Draf tidak ikut dikirim.
- **B2, bukan R2.** R2 harus diaktifkan lewat checkout. Bucket B2 dibuat **privat**, karena bucket publik meminta riwayat pembayaran. Worker menandatangani permintaan ke B2, jadi kuncinya tidak pernah sampai ke browser. Gambar disimpan browser selama setahun, dan juga oleh Cloudflare kalau aplikasinya memakai domain sendiri. Batas gratis B2 10 GB.
- **Gambar tidak pernah diganti.** Versi lama modul masih memakainya, jadi perbaikan selalu memakai nama baru.
- **Kunci jawaban** disimpan di berkas modul dan dibuang oleh API. Soal ujian di `isi/ujian/` tidak dikirim ke D1 sama sekali. Selama repositori ini publik, keduanya tetap bisa dibaca di GitHub.

- **Satu isi, tiga format cetak.** RPP, RPM, dan modul ajar disusun dari modul yang sama oleh `skema/format.ts`. PDF dibuat browser lewat jendela cetak. Identitas sekolah dan guru hanya disimpan di perangkat pengguna.

## Batas paket gratis Cloudflare

Dicek 25 Desember 2026: 100.000 permintaan API dan 5 juta baris D1 dibaca per hari, 10 milidetik kerja prosesor per permintaan, 500 MB per database.

## Belum dibuat

API perubahan untuk ekosistem sekolah beserta kunci aksesnya, masuk dengan Google, bantuan kecil Gemini, dan mode mengajar.
