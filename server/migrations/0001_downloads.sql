CREATE TABLE IF NOT EXISTS downloads (
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('pdf','poster','square','story')),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS downloads_date ON downloads(created_at);
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
