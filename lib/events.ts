import { customAlphabet } from "nanoid";
import { getDb, type EventRow, type PhotoRow } from "./db";
import { activeBackend } from "./storage";

/** Hard ceiling on photos per event — guards storage/DB against abuse. */
export const MAX_PHOTOS_PER_EVENT = 2000;

// URL-friendly, unambiguous ids (no look-alike chars).
const newId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 10);
const newKey = customAlphabet(
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789abcdefghijkmnpqrstuvwxyz",
  24,
);

/** Normalise a free-text tag list into a comma-separated, de-duped string. */
export function normaliseTags(input: string | null | undefined): string | null {
  if (!input) return null;
  const tags = Array.from(
    new Set(
      input
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 30))
        .filter(Boolean),
    ),
  ).slice(0, 10);
  return tags.length ? tags.join(",") : null;
}

export function createEvent(opts: { name: string; userId: string }): EventRow {
  const row: EventRow = {
    id: newId(),
    name: opts.name.trim().slice(0, 120) || "Untitled event",
    organizer_key: newKey(),
    user_id: opts.userId,
    cover_photo_id: null,
    storage: activeBackend(),
    gdrive_folder_id: null,
    created_at: Date.now(),
  };
  getDb()
    .prepare(
      `INSERT INTO events
         (id, name, organizer_key, user_id, cover_photo_id, storage, gdrive_folder_id, created_at)
       VALUES
         (@id, @name, @organizer_key, @user_id, @cover_photo_id, @storage, @gdrive_folder_id, @created_at)`,
    )
    .run(row);
  return row;
}

export function listEventsByUser(userId: string): EventRow[] {
  return getDb()
    .prepare(`SELECT * FROM events WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId) as EventRow[];
}

export function getEvent(id: string): EventRow | undefined {
  return getDb().prepare(`SELECT * FROM events WHERE id = ?`).get(id) as
    | EventRow
    | undefined;
}

export function listPhotos(eventId: string): PhotoRow[] {
  return getDb()
    .prepare(
      `SELECT * FROM photos WHERE event_id = ? ORDER BY created_at DESC`,
    )
    .all(eventId) as PhotoRow[];
}

export function getPhoto(id: string): PhotoRow | undefined {
  return getDb().prepare(`SELECT * FROM photos WHERE id = ?`).get(id) as
    | PhotoRow
    | undefined;
}

export function photoCount(eventId: string): number {
  const r = getDb()
    .prepare(`SELECT COUNT(*) AS n FROM photos WHERE event_id = ?`)
    .get(eventId) as { n: number };
  return r.n;
}

export function insertPhoto(p: PhotoRow): void {
  getDb().prepare(
    `INSERT INTO photos
       (id, event_id, ext, mime, width, height, size, uploader, caption, tags, full_ref, thumb_ref, created_at)
     VALUES
       (@id, @event_id, @ext, @mime, @width, @height, @size, @uploader, @caption, @tags, @full_ref, @thumb_ref, @created_at)`,
  ).run(p);

  // First photo of an event becomes its cover automatically.
  getDb().prepare(
    `UPDATE events SET cover_photo_id = @id
     WHERE id = @event_id AND cover_photo_id IS NULL`,
  ).run({ id: p.id, event_id: p.event_id });
}

export function deletePhoto(id: string): PhotoRow | undefined {
  const photo = getPhoto(id);
  if (!photo) return undefined;
  getDb().prepare(`DELETE FROM photos WHERE id = ?`).run(id);
  // If we deleted the cover, promote the newest remaining photo.
  const next = getDb()
    .prepare(
      `SELECT id FROM photos WHERE event_id = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .get(photo.event_id) as { id: string } | undefined;
  getDb().prepare(`UPDATE events SET cover_photo_id = ? WHERE id = ?`).run(
    next?.id ?? null,
    photo.event_id,
  );
  return photo;
}

export { newId };
