import { mkdirSync } from "node:fs";
import { readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR, type EventRow, type PhotoRow } from "../db";
import type { FetchedImage, StorageProvider, StoredRefs } from "./types";

function eventDir(eventId: string): string {
  const dir = path.join(UPLOADS_DIR, eventId);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function fullPath(eventId: string, photoId: string, ext: string): string {
  return path.join(eventDir(eventId), `${photoId}.${ext}`);
}

function thumbPath(eventId: string, photoId: string): string {
  return path.join(eventDir(eventId), `${photoId}.thumb.webp`);
}

/** "Our storage" — local filesystem, one folder per event. */
export const localProvider: StorageProvider = {
  kind: "local",

  async store(event, photoId, image): Promise<StoredRefs> {
    await Promise.all([
      writeFile(fullPath(event.id, photoId, image.ext), image.full),
      writeFile(thumbPath(event.id, photoId), image.thumb),
    ]);
    return { fullRef: null, thumbRef: null };
  },

  async fetch(event, photo, size): Promise<FetchedImage> {
    if (size === "thumb") {
      return {
        data: await readFile(thumbPath(event.id, photo.id)),
        contentType: "image/webp",
      };
    }
    return {
      data: await readFile(fullPath(event.id, photo.id, photo.ext)),
      contentType: photo.mime,
    };
  },

  async remove(event: EventRow, photo: PhotoRow): Promise<void> {
    await Promise.allSettled([
      unlink(fullPath(event.id, photo.id, photo.ext)),
      unlink(thumbPath(event.id, photo.id)),
    ]);
  },
};
