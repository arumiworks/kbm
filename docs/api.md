# API

Alamat dasar: `/api/v1`. Semua jawaban berbentuk JSON dan boleh disimpan 5 menit.

| Alamat | Hasil |
|---|---|
| `GET /modul` | Katalog. Saringan: `jenjang`, `kelas`, `mapel`, `pendekatan`, `mode`, `pengajar`, `cari`, `halaman` |
| `GET /modul/:id` | Modul lengkap pada versi terbaru |
| `GET /modul/:id/versi` | Riwayat versi |
| `GET /modul/:id/versi/:versi` | Modul lengkap pada versi tertentu |
| `GET /peta` | Jumlah topik dan yang sudah punya modul, per mata pelajaran dan kelas |
| `GET /peta/:id` | Teks CP resmi, jam menurut struktur kurikulum, topik, tujuan, dan modulnya. Contoh id: `mtk-4` |
| `GET /peta/:id/fase` | Topik semua kelas dalam fase yang sama, untuk menyusun ATP |
| `GET /riset` | Artikel riset beserta modul yang memakainya. Saringan: `tema` |
| `GET /ujian` | Daftar paket ujian |
| `GET /ujian/:id` | Paket ujian lengkap dengan kunci |
| `GET /acuan` | Capaian dan peraturan |

Nilai `pengajar`: `guru-kelas`, `guru-mapel-dasar`, atau `guru-mapel-menengah`.

Gambar ada di luar alamat dasar itu: `GET /bahan/<berkas>`. Isinya tidak pernah berubah, jadi boleh disimpan selamanya.

`topik` di jawaban modul memakai kode topik SIGRAK, jadi modul bisa langsung dicocokkan dengan kurikulum di sana.

`pilihan` di jawaban modul mendaftar semua pendekatan dengan `inti` yang sama. Daftarnya kosong kalau modul itu hanya punya satu pendekatan. Perubahan yang dibuat guru di halaman tidak ada di API.

`sidik` adalah SHA-256 dari isi modul beserta kuncinya. Kalau sidiknya sama, isinya tidak berubah.

Kesalahan selalu berbentuk `{ "pesan": "..." }` dengan status 400, 404, atau 500. Kunci jawaban ikut disertakan, jadi aplikasi sekolah harus menyembunyikannya dari layar murid.
