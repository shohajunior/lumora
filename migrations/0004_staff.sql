CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT OR IGNORE INTO staff (id, username, password_hash, salt, created_at) VALUES
  ('staff-admintest', 'admintest', 'ieXFpkHe+Ze/Ohe0AOCfwp0yPogLaic6rcxDdmueOOk=', 'KqKHVyWOw+hMfiMQfp4puw==', '2026-12-13T11:05:00.000Z');
