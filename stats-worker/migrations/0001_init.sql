CREATE TABLE IF NOT EXISTS page_stats (
  key        TEXT PRIMARY KEY,
  views      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS page_views (
  key          TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  day          TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  PRIMARY KEY (key, visitor_hash, day)
);

CREATE TABLE IF NOT EXISTS page_likes (
  key          TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  PRIMARY KEY (key, visitor_hash)
);
