# Sinkronisasi ke aplikasi lain

Arahnya satu: aplikasi penerima mengambil isi dari sini. Tidak ada kunci, karena semua isinya memang terbuka. Tidak ada alamat untuk mengubah isi dari luar.

## Langkah penerima

1. Ambil `GET /api/v1/sinkron`, paling sering sekali sejam. Simpan `ETag`, lalu kirim sebagai `If-None-Match` berikutnya. Balasan 304 berarti tidak ada yang berubah.
2. Bandingkan `sidik` dan `status` setiap baris dengan yang tersimpan.
3. Ambil `alamat` hanya untuk baris yang baru atau `sidik`-nya berbeda.
4. Periksa isinya dengan `GET /api/v1/skema/<jenis>` (JSON Schema). Kalau tidak cocok, simpan versi lama dan laporkan.
5. Baris yang hilang dari daftar ditandai ditarik. Jangan menghapus dokumen guru yang dibuat dari isi itu.

## Daftar

```json
{ "format": 1, "isi": [{ "jenis": "modul", "id": "ipa-d-7-suhu", "versi": "1.0.0", "status": "contoh", "sidik": "…", "layak": false, "alamat": "/api/v1/modul/ipa-d-7-suhu/versi/1.0.0" }] }
```

- `layak` bernilai `true` kalau isinya sudah ditinjau guru. Penerima hanya boleh menampilkan yang ini kepada guru.
- `sidik` adalah SHA-256 dari `JSON.stringify` isinya. Untuk modul, yang dihitung hanya bagian `isi` di balasannya.
- `versi` hanya ada pada modul. Versi yang sudah terbit tidak pernah berubah, jadi isinya aman disimpan selamanya.

## Yang perlu ikut dibawa

- **Lisensi dan sumber.** Tampilkan `lisensi`, `sumber`, dan nama Pusat Modul. Hasil ubahan dari isi CC BY-SA harus dibagikan dengan lisensi yang sama.
- **Gambar.** Ada di `/bahan/<berkas>`. Namanya tidak pernah dipakai ulang, jadi boleh disalin sekali saja.
- **Kode.** Kode mata pelajaran, fase, dan jenjang memakai daftar di `skema/daftar.ts`. Penerima membuat tabel padanannya sendiri dan melewati kode yang belum dikenal.

`format` naik hanya kalau bentuk daftarnya berubah dengan cara yang merusak penerima lama. Tambahan kolom tidak menaikkannya.
