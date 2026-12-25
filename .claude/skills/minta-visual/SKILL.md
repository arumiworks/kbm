---
name: minta-visual
description: Menulis tugas gambar atau animasi untuk agent visual (Nano Banana, Codex, dan sejenisnya) di visual/tugas dengan prompt Inggris yang rinci. Pakai setelah membuat modul, atau saat diminta menambah gambar, animasi, atau ilustrasi komik.
---

# Menulis tugas visual

1. **Pilih yang menolong belajar.** Gambar harus menjelaskan sesuatu yang sulit ditulis: proses, perbandingan, bentuk, atau suasana komik. Jangan meminta hiasan. Satu modul biasanya cukup 2 sampai 5 tugas.
2. **Pilih bentuknya.**

   | Bentuk | Untuk |
   |---|---|
   | `gambar` | Suasana, tokoh, benda. Cocok untuk model gambar |
   | `animasi-svg` | Diagram, kisi, grafik, dan angka yang harus tepat. Cocok untuk agent kode |
   | `animasi-frame` | Langkah kegiatan nyata, 2 sampai 12 gambar. Cocok untuk model gambar |

3. **Tulis `visual/tugas/<id>.json`.** Bentuknya di `skema/visual.ts`. Contoh terbaik: `gerak-kode-baris.json` dan `komik-tenun-panel-1.json`.
4. Jalankan `npm run visual:daftar`, lalu `npm run cek:isi`.

## Prompt yang baik

- Ditulis dalam bahasa Inggris, lengkap tanpa harus membaca modulnya.
- Urutannya: tujuan, tempat, siapa dan apa, letak di bidang gambar, sudut pandang, cahaya, lalu detail yang wajib benar.
- Sebut jumlah, warna, dan ukuran dengan angka. "Rows of 1, 3, 5, 7" lebih baik daripada "a nice pattern".
- `gerak` menyebut lama satu putaran, urutan kejadian dengan detiknya, dan keadaan akhirnya.
- `syarat` berisi hal yang bisa dilihat ya atau tidak.
- Teks di gambar raster dilarang. Dialog komik ditampilkan aplikasi sebagai teks.
- Tokoh yang muncul lebih dari sekali ditulis di `visual/gaya.json` dan punya lembar acuan.
- Budaya daerah: sebut bendanya dengan ciri yang benar dan sumbernya sudah dibaca. Jangan meminta tiruan motif milik perajin.
