-- Logical schema proposal for a future private database.
-- Not applied to a live database in MVP 0.1.
CREATE TABLE content_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','multichannel')),
  copy TEXT,
  drive_file_id TEXT,
  asset_url TEXT,
  scheduled_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft','approval','approved','scheduled','published','rejected')),
  approval_by TEXT,
  approved_at TEXT,
  published_at TEXT,
  external_post_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE audit_events (
  id TEXT PRIMARY KEY,
  content_id TEXT NOT NULL REFERENCES content_items(id),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  detail TEXT
);
-- Access tokens and OAuth secrets belong in a private secret store, never these tables.
