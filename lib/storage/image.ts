import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB per photo
export const MAX_FILES_PER_UPLOAD = 30; // images accepted in one request
// Reject decompression bombs: a 24k×24k image is well past any real camera but
// could exhaust memory while decoding. sharp throws past this pixel count.
const MAX_INPUT_PIXELS = 24_000 * 24_000;
const THUMB_WIDTH = 600; // px, longest edge for grid thumbnails

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

export function extForMime(mime: string): string | null {
  return MIME_EXT[mime] ?? null;
}

export type ProcessedImage = {
  full: Buffer; // re-encoded JPEG, EXIF/GPS stripped, auto-rotated
  thumb: Buffer; // small WebP for the gallery grid
  ext: "jpg";
  mime: "image/jpeg";
  width: number;
  height: number;
  size: number;
};

/**
 * Normalise an uploaded image independent of where it will be stored:
 * auto-rotate via EXIF, strip metadata, produce a full JPEG + a WebP thumbnail.
 */
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  const sharpOpts = { failOn: "none" as const, limitInputPixels: MAX_INPUT_PIXELS };
  const base = sharp(input, sharpOpts).rotate(); // honour EXIF orientation
  const meta = await base.metadata();

  const full = await base
    .clone()
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const thumb = await sharp(input, sharpOpts)
    .rotate()
    .resize(THUMB_WIDTH, THUMB_WIDTH, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();

  return {
    full: full.data,
    thumb,
    ext: "jpg",
    mime: "image/jpeg",
    width: full.info.width ?? meta.width ?? 0,
    height: full.info.height ?? meta.height ?? 0,
    size: full.data.length,
  };
}
