ALTER TABLE modul ADD COLUMN mode TEXT;
ALTER TABLE modul ADD COLUMN pendekatan TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(pendekatan));
ALTER TABLE modul ADD COLUMN daerah TEXT;

CREATE TABLE riset (
  id TEXT PRIMARY KEY,
  terbit TEXT NOT NULL,
  tema TEXT NOT NULL CHECK (json_valid(tema)),
  isi TEXT NOT NULL CHECK (json_valid(isi))
);

CREATE TABLE modul_riset (
  modul_id TEXT NOT NULL REFERENCES modul (id) ON DELETE CASCADE,
  riset_id TEXT NOT NULL REFERENCES riset (id),
  PRIMARY KEY (modul_id, riset_id)
);
CREATE INDEX modul_riset_balik ON modul_riset (riset_id);

CREATE TABLE ujian (
  id TEXT PRIMARY KEY,
  mapel TEXT NOT NULL,
  kelas INTEGER NOT NULL,
  isi TEXT NOT NULL CHECK (json_valid(isi))
);
