---
name: perbarui-modul
description: Memperbarui, memperbaiki, atau menerbitkan modul ajar yang sudah ada di isi/modul, termasuk menaikkan nomor versi dan menulis catatan perubahan.
---

# Memperbarui modul

1. Baca `modul.json` dan versi terakhir modul itu.
2. Pilih jenis perubahan:

   | Jenis | Kapan | Contoh |
   |---|---|---|
   | `besar` | Capaian, tujuan, atau acuan berubah | 1.2.0 menjadi 2.0.0 |
   | `tambah` | Kegiatan, soal, atau bahan bertambah atau diganti | 1.2.0 menjadi 1.3.0 |
   | `perbaikan` | Salah ketik, angka salah, kalimat diperjelas | 1.2.0 menjadi 1.2.1 |

3. Kalau statusnya `draf` atau `contoh`, versi terakhir boleh diubah langsung. Selain itu, buat versi baru:
   ```bash
   npm run modul:naik -- mat-b-4-pecahan-senilai tambah "Menambah LKPD untuk murid yang perlu bantuan." "Nama penulis"
   ```
4. Ubah hanya bagian yang diminta. Jangan merapikan bagian lain sekalian, karena guru harus membaca ulang semuanya.
5. Catatan perubahan ditulis untuk guru: apa yang berbeda di kelas, bukan nama berkas.
6. Jalankan `npm run cek:isi`, lalu skill `tinjau-modul`, lalu ajukan pull request.

## Menerbitkan

`versiTerbit` menentukan versi yang dilihat guru. Ubah hanya setelah pemilik repositori menyebut nama guru peninjau:

1. Isi `peninjau` pada catatan versi itu.
2. Ubah `versiTerbit` ke versi itu.
3. Ubah `status` menjadi `terbit`.

Kesalahan yang berbahaya atau kunci jawaban yang salah: buat versi `perbaikan` dan tandai pull request sebagai mendesak.
