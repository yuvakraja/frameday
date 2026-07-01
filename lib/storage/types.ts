import type { EventRow, PhotoRow } from "../db";
import type { ProcessedImage } from "./image";

export type StoredRefs = {
  // Provider-specific handles persisted on the photo row. For local storage
  // these stay null (paths are derived); for Drive they hold the file ids.
  fullRef: string | null;
  thumbRef: string | null;
};

export type FetchedImage = {
  data: Buffer;
  contentType: string;
};

/**
 * A pluggable place to put event photos. Implementations only move bytes around;
 * all metadata lives in SQLite regardless of backend, so the gallery, tags,
 * filtering and download-all work identically across providers.
 */
export interface StorageProvider {
  readonly kind: EventRow["storage"];

  /** Persist the full image + thumbnail for a photo. */
  store(
    event: EventRow,
    photoId: string,
    image: ProcessedImage,
  ): Promise<StoredRefs>;

  /** Return the bytes for a photo, either the full image or its thumbnail. */
  fetch(
    event: EventRow,
    photo: PhotoRow,
    size: "full" | "thumb",
  ): Promise<FetchedImage>;

  /** Best-effort removal of a photo's stored bytes. */
  remove(event: EventRow, photo: PhotoRow): Promise<void>;
}
