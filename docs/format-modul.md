# Format modul

Sumber kebenarannya `skema/modul.ts`. `npm run cek:isi` menyebut setiap bagian yang belum benar.

## Id

`<mapel>-<fase>-<kelas>-<topik>`, misalnya `ipa-d-7-suhu`. Kode mata pelajaran ada di `skema/daftar.ts`. Id tidak berubah walaupun judulnya berubah.

## modul.json

| Bagian | Isinya |
|---|---|
| `status` | `draf`, `contoh`, `terbit`, `perlu_ditinjau`, atau `arsip`. Draf tidak pernah tampil di aplikasi |
| `versiTerbit` | Versi yang dilihat guru |
| `perubahan` | Catatan setiap versi, yang terbaru di atas. `peninjau` berisi `null` sampai guru memeriksa |

## versi/<nomor>.json

| Bagian | Isinya |
|---|---|
| `judul`, `ringkasan` | Ringkasan satu kalimat, tampil di katalog |
| `mapel`, `jenjang`, `kelas`, `fase` | Kelas 1 sampai 6 untuk SD dan MI, 7 sampai 9 untuk SMP dan MTs |
| `alokasi` | Jumlah pertemuan dan menit per pertemuan |
| `acuan` | Id dari `isi/acuan/acuan.json` |
| `perencanaan` | Capaian, tujuan, prasyarat, asesmen awal, dimensi, kerangka pembelajaran, dan alat |
| `pelaksanaan` | Satu butir per pertemuan. Jumlah menit langkahnya harus sama dengan alokasi |
| `evaluasi` | Asesmen formatif, soal dan kunci, rubrik, remedial, pengayaan, dan refleksi |
| `bahanAjar` | Bacaan, LKPD, dan media sebagai teks. `\n` untuk baris baru |
| `gambar` | Nama berkas di `isi/bahan/`, teks pengganti, sumber, dan lisensi |

Tahap langkah: `pembuka`, `memahami`, `mengaplikasi`, `merefleksi`, `penutup`. Tiga yang di tengah wajib ada.

## Soal ujian

Satu paket satu berkas: `isi/ujian/<id>.json`. Sumber kebenarannya `skema/ujian.ts`.

| Bagian | Isinya |
|---|---|
| `jenis` | `harian`, `tengah-semester`, `akhir-semester`, atau `akhir-jenjang` |
| `status` | `draf` atau `siap`. Status `siap` butuh nama `peninjau` |
| `modul` | Id modul yang diujikan |
| `soal` | `bentuk` berisi `pilihan-ganda`, `isian`, atau `uraian`. Uraian wajib punya `pedomanSkor` |
