import type { EventRow, StorageKind } from "../db";
import { localProvider } from "./local";
import { r2Provider, isR2Configured } from "./r2";
import type { StorageProvider } from "./types";

export {
  MAX_UPLOAD_BYTES,
  MAX_FILES_PER_UPLOAD,
  extForMime,
  processImage,
} from "./image";
export type { ProcessedImage } from "./image";
export { isR2Configured } from "./r2";
export type { StorageProvider, FetchedImage } from "./types";

/**
 * The single "Frameday Cloud" backend. Cloudflare R2 in production; a local
 * filesystem fallback in development so the app runs with zero configuration.
 */
export function activeBackend(): StorageKind {
  return isR2Configured() ? "r2" : "local";
}

export function providerFor(event: EventRow): StorageProvider {
  switch (event.storage) {
    case "r2":
      return r2Provider;
    case "local":
    default:
      return localProvider;
  }
}
