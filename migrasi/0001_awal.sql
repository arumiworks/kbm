-- Database ini cerminan folder isi/. Jangan mengubah datanya langsung.
CREATE TABLE acuan (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  jenis TEXT NOT NULL,
  mapel TEXT NOT NULL CHECK (json_valid(mapel)),
  tahun INTEGER NOT NULL,
  digantikan_oleh TEXT,
  catatan TEXT
);

CREATE TABLE modul (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  ringkasan TEXT NOT NULL,
  mapel TEXT NOT NULL,
  kelas INTEGER NOT NULL,
  fase TEXT NOT NULL,
  jenjang TEXT NOT NULL CHECK (json_valid(jenjang)),
  pertemuan INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('contoh', 'terbit', 'perlu_ditinjau', 'arsip')),
  versi TEXT NOT NULL,
  diperbarui TEXT NOT NULL
);
CREATE INDEX modul_saring ON modul (status, kelas, mapel);

CREATE TABLE modul_versi (
  modul_id TEXT NOT NULL REFERENCES modul (id) ON DELETE CASCADE,
  versi TEXT NOT NULL,
  mayor INTEGER NOT NULL,
  minor INTEGER NOT NULL,
  tambalan INTEGER NOT NULL,
  tanggal TEXT NOT NULL,
  catatan TEXT NOT NULL,
  penulis TEXT NOT NULL,
  peninjau TEXT,
  sidik TEXT NOT NULL,
  isi TEXT NOT NULL CHECK (json_valid(isi)),
  PRIMARY KEY (modul_id, versi)
);
CREATE INDEX modul_versi_urut ON modul_versi (modul_id, mayor DESC, minor DESC, tambalan DESC);

CREATE TABLE modul_acuan (
  modul_id TEXT NOT NULL REFERENCES modul (id) ON DELETE CASCADE,
  acuan_id TEXT NOT NULL REFERENCES acuan (id),
  PRIMARY KEY (modul_id, acuan_id)
);
CREATE INDEX modul_acuan_balik ON modul_acuan (acuan_id);
