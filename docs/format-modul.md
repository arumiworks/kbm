# Format modul

Sumber kebenarannya `skema/modul.ts`. `npm run cek:isi` menyebut setiap bagian yang belum benar.

## Id

`<mapel>-<fase>-<kelas>-<topik>`, misalnya `ipa-d-7-suhu`. Kode mata pelajaran ada di `skema/daftar.ts`. Id tidak berubah walaupun judulnya berubah.

## modul.json

| Bagian | Isinya |
|---|---|
| `status` | `draf`, `contoh`, `terbit`, `perlu_ditinjau`, atau `arsip`. Draf tidak pernah tampil di aplikasi |
| `versiTerbit` | Versi yang dilihat guru |
| `topik` | Kode topik dari `isi/peta/` yang diajarkan modul ini. Harus sama mata pelajaran dan kelasnya |
| `inti`, `varian` | Diisi bersama kalau satu bahasan punya beberapa pendekatan. Lihat bagian Inti dan pendekatan |
| `perubahan` | Catatan setiap versi, yang terbaru di atas. `peninjau` berisi `null` sampai guru memeriksa |

## versi/<nomor>.json

| Bagian | Isinya |
|---|---|
| `judul`, `ringkasan` | Ringkasan satu kalimat, tampil di katalog |
| `mapel`, `jenjang`, `kelas`, `fase` | Kelas 1 sampai 6 untuk SD dan MI, 7 sampai 9 untuk SMP dan MTs |
| `alokasi` | Jumlah pertemuan dan menit per pertemuan |
| `acuan` | Id dari `isi/acuan/acuan.json` |
| `perencanaan` | Capaian, tujuan, prasyarat, asesmen awal, dimensi, kerangka pembelajaran, dan alat. `kodeCapaian` berisi kode CP dari `isi/capaian/`, dan `capaian` mengutip teksnya persis. Wajib sebelum modul berstatus `terbit` |
| `strategi` | Pendekatan, perangkat murid, IFP beserta cadangannya, konteks lokal, bantuan AI, dan riset yang dipakai. Wajib untuk modul baru |
| `pelaksanaan` | Satu butir per pertemuan. Jumlah menit langkahnya harus sama dengan alokasi |
| `evaluasi` | Asesmen formatif, soal dan kunci, rubrik, remedial, pengayaan, dan refleksi |
| `bahanAjar` | `jenis`: `materi`, `bacaan`, `lkpd`, `lkpd-digital`, `komik`, atau `media`. `\n` untuk baris baru. Boleh punya `tabel` dan `kunci`. Komik wajib punya `panel` |
| `gambar` | `berkas` dan `gerak` di `isi/bahan/`, teks pengganti, sumber, dan lisensi. `untuk` menaruhnya di satu bahan atau panel komik. Biasanya diisi oleh `npm run visual:pasang` |

Tahap langkah: `pembuka`, `memahami`, `mengaplikasi`, `merefleksi`, `penutup`. Tiga yang di tengah wajib ada.

Bagian pilihan di `perencanaan`: `karakteristikMateri`, `lintasDisiplin`, `miskonsepsi`. Di langkah: `prinsip`. Di soal: `level` dan `skor`. Di `evaluasi`: `observasi` dan `ketuntasan`. Contoh yang memakai semuanya: `isi/modul/informatika-d-7-pola-tenun/versi/1.0.0.json`.

## Inti dan pendekatan

Satu bahasan boleh punya beberapa pendekatan. Setiap pendekatan adalah modul dengan riwayat versinya sendiri, dan semuanya merujuk satu inti di `isi/inti/<id>.json`.

| Lapis | Isinya | Siapa yang mengubah |
|---|---|---|
| Inti tetap | `capaian`, `kodeCapaian`, `tujuan`, `karakteristikMateri`, `miskonsepsi`, `rubrik` | Diubah di `isi/inti`, lalu semua pendekatannya dibuatkan versi baru |
| Pendekatan | Strategi, kegiatan, alat, soal, dan LKPD | Penulis modul, lewat versi baru |
| Ruang guru | Konteks lokal, alat, asesmen awal, kerangka, kegiatan, waktu, tindak lanjut, dan LKPD | Guru, langsung di halaman modul. Daftarnya di `skema/sesuaikan.ts` |

- Yang wajib menurut aturan resmi hanya CP. Bagian inti lain adalah aturan aplikasi ini.
- `npm run cek:isi` menolak versi terakhir yang intinya berbeda. Versi lama tidak dicocokkan.
- `varian.nama` harus berbeda di antara pendekatan, dan `varian.cocok` membantu guru memilih.
- Perubahan guru hanya disimpan di perangkatnya, terikat pada satu versi, dan tidak pernah dikirim ke server.

Buat pendekatan baru dengan `npm run varian:baru -- mat-b-4-bangun-datar luar-kelas "Luar kelas" "Nama penulis"`.

## Riset

Satu artikel satu berkas: `isi/riset/artikel/<id>.json`. Sumber kebenarannya `skema/riset.ts`. Topik pencarian mingguan ada di `isi/riset/topik.json`.

## Latihan speaking

Satu latihan satu berkas: `isi/speaking/<id>.json`. Sumber kebenarannya `skema/speaking.ts`. Statusnya sama dengan soal ujian.

## Soal ujian

Satu paket satu berkas: `isi/ujian/<id>.json`. Sumber kebenarannya `skema/ujian.ts`.

| Bagian | Isinya |
|---|---|
| `jenis` | `harian`, `tengah-semester`, `akhir-semester`, atau `akhir-jenjang` |
| `status` | `draf`, `contoh`, atau `siap`. Draf tidak tampil di aplikasi. Status `siap` butuh nama `peninjau` |
| `modul` | Id modul yang diujikan |
| `rujukan` | Bacaan, tabel, atau gambar untuk soal `dari` sampai `sampai`. Tampil di atas soal pertamanya. Semua soalnya harus berbentuk sama, dan antar-rujukan tidak boleh bertumpuk |
| `soal` | `bentuk` berisi `pilihan-ganda`, `isian`, atau `uraian`. Uraian wajib punya `pedomanSkor`. Tulis `"jawab": "gambar"` kalau murid perlu kotak kosong untuk menggambar |
