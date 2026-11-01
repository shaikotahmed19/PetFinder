CREATE TABLE downloads_with_kits (
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('pdf','poster','square','story','kit')),
 created_at TEXT NOT NULL
);
INSERT INTO downloads_with_kits (id,kind,created_at) SELECT id,kind,created_at FROM downloads;
DROP TABLE downloads;
ALTER TABLE downloads_with_kits RENAME TO downloads;
CREATE INDEX downloads_date ON downloads(created_at);
