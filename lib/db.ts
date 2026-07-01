import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Where runtime state lives. Kept out of the repo via .gitignore.
export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

// Reuse a single connection across hot-reloads in dev.
const globalForDb = globalThis as unknown as { __db?: Database.Database };

function init(): Database.Database {
  mkdirSync(UPLOADS_DIR, { recursive: true });
  const conn = new Database(path.join(DATA_DIR, "app.db"));
  conn.pragma("journal_mode = WAL");
  conn.pragma("busy_timeout = 5000");
  conn.pragma("foreign_keys = ON");
  conn.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE,
      name          TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at    INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token      TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      organizer_key TEXT NOT NULL,
      user_id       TEXT,
      cover_photo_id TEXT,
      storage       TEXT NOT NULL DEFAULT 'local',
      gdrive_folder_id TEXT,
      created_at    INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS photos (
      id           TEXT PRIMARY KEY,
      event_id     TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      ext          TEXT NOT NULL,
      mime         TEXT NOT NULL,
      width        INTEGER NOT NULL,
      height       INTEGER NOT NULL,
      size         INTEGER NOT NULL,
      uploader     TEXT,
      caption      TEXT,
      tags         TEXT,
      full_ref     TEXT,
      thumb_ref    TEXT,
      created_at   INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_photos_event
      ON photos(event_id, created_at DESC);
  `);
  migrate(conn);
  return conn;
}

// Add columns introduced after the first release to pre-existing dev databases.
function migrate(conn: Database.Database): void {
  const cols = (table: string) =>
    new Set(
      (conn.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map(
        (c) => c.name,
      ),
    );
  const add = (table: string, col: string, def: string) =>
    conn.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);

  const ev = cols("events");
  if (!ev.has("storage")) add("events", "storage", "TEXT NOT NULL DEFAULT 'local'");
  if (!ev.has("gdrive_folder_id")) add("events", "gdrive_folder_id", "TEXT");
  if (!ev.has("user_id")) add("events", "user_id", "TEXT");

  const ph = cols("photos");
  if (!ph.has("tags")) add("photos", "tags", "TEXT");
  if (!ph.has("full_ref")) add("photos", "full_ref", "TEXT");
  if (!ph.has("thumb_ref")) add("photos", "thumb_ref", "TEXT");
}

/**
 * Lazily open the database on first use. Opening at module load would run
 * during Next's build-time page-data collection, where several bundled route
 * modules race to open the same file (SQLITE_BUSY).
 */
export function getDb(): Database.Database {
  if (!globalForDb.__db) globalForDb.__db = init();
  return globalForDb.__db;
}

export type StorageKind = "local" | "r2";

export type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: number;
};

export type SessionRow = {
  token: string;
  user_id: string;
  created_at: number;
  expires_at: number;
};

export type EventRow = {
  id: string;
  name: string;
  organizer_key: string;
  user_id: string | null;
  cover_photo_id: string | null;
  storage: StorageKind;
  gdrive_folder_id: string | null;
  created_at: number;
};

export type PhotoRow = {
  id: string;
  event_id: string;
  ext: string;
  mime: string;
  width: number;
  height: number;
  size: number;
  uploader: string | null;
  caption: string | null;
  tags: string | null; // comma-separated, normalised lower-case
  full_ref: string | null; // provider-specific id (e.g. Drive fileId); null for local
  thumb_ref: string | null;
  created_at: number;
};
