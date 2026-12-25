# Folder visual

Tempat kerja agent yang membuat gambar dan animasi, misalnya Nano Banana atau Codex.

| Berkas | Isinya |
|---|---|
| `DAFTAR.md` | Semua tugas dengan prompt Inggris yang tinggal disalin |
| `AGENTS.md` | Aturan untuk agent visual |
| `gaya.json` | Gaya gambar dan ciri tokoh, ikut masuk ke setiap prompt |
| `tugas/` | Sumber daftar tugas |
| `hasil/<id tugas>/` | Tempat menaruh hasil |

## Alurnya

1. Salin satu prompt dari `DAFTAR.md` ke agent visual. Lampirkan gambar acuan kalau diminta.
2. Unggah hasilnya ke `visual/hasil/<id tugas>/`. Di GitHub bisa lewat **Add file**, **Upload files**. Untuk tugas satu gambar, nama berkasnya bebas.
3. Minta agent kode: "Pasang visual yang sudah masuk." Agent memeriksa, mengecilkan, dan memasangnya ke modul lewat pull request.
4. Setelah digabungkan, GitHub mengirim gambarnya ke Backblaze B2 dan aplikasi menampilkannya.
