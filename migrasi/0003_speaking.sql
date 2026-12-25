CREATE TABLE speaking (
  id TEXT PRIMARY KEY,
  kelas INTEGER NOT NULL,
  isi TEXT NOT NULL CHECK (json_valid(isi))
);
