---
name: buat-speaking
description: Membuat atau memperbaiki latihan speaking Bahasa Inggris di isi/speaking, dengan kalimat untuk dibaca, pertanyaan bebas, kata bantu, dan rubrik. Pakai saat diminta latihan berbicara atau tes speaking dengan AI.
---

# Membuat latihan speaking

1. Tentukan kelas, situasi nyata, dan bentuk bahasa yang dilatih. Situasi dari daerah murid lebih baik daripada situasi umum.
2. Tulis `isi/speaking/<id>.json`. Bentuknya di `skema/speaking.ts`. Contoh: `bing-d-7-welcome-to-my-village.json`.
3. Jalankan `npm run cek:isi`, lalu ajukan pull request dengan status `draf` atau `contoh`. Status `siap` butuh nama guru peninjau.

## Isi yang baik

- `baca`: 3 sampai 6 kalimat, paling panjang 12 kata, dari yang mudah ke yang sulit. Hindari kata yang ejaannya berbeda di Inggris dan Amerika, karena AI bisa menulis yang satunya.
- `nama`: semua nama orang dan tempat di `baca`. AI sering salah menulisnya, jadi tidak ikut dihitung.
- `jawab`: pertanyaan terbuka. `contoh` harus memakai semua kata di `petunjuk`.
- `tanpaAi`: kegiatan berpasangan yang bisa dipakai saat internet mati.
- `rubrik`: dinilai guru. Jangan menulis skor otomatis untuk pengucapan.
