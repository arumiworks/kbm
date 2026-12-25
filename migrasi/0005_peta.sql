-- Satu baris untuk satu mata pelajaran di satu kelas. Topiknya disimpan sebagai JSON.
CREATE TABLE peta (
  id TEXT PRIMARY KEY,
  kode TEXT NOT NULL,
  nama TEXT NOT NULL,
  mapel TEXT NOT NULL,
  jenis TEXT NOT NULL,
  kelas INTEGER NOT NULL,
  jenjang TEXT NOT NULL CHECK (json_valid(jenjang)),
  dikurasi INTEGER NOT NULL,
  jumlah INTEGER NOT NULL,
  isi TEXT NOT NULL CHECK (json_valid(isi))
);
CREATE TABLE modul_topik (
  modul_id TEXT NOT NULL REFERENCES modul (id) ON DELETE CASCADE,
  topik TEXT NOT NULL,
  judul TEXT NOT NULL,
  peta_id TEXT NOT NULL,
  PRIMARY KEY (modul_id, topik)
);
CREATE INDEX modul_topik_peta ON modul_topik (peta_id);
