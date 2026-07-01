import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import type { EventRow, PhotoRow } from "../db";
import type { ProcessedImage } from "./image";
import type { FetchedImage, StorageProvider, StoredRefs } from "./types";

type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
};

function loadConfig(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  if (accountId && accessKeyId && secretAccessKey && bucket) {
    return { accountId, accessKeyId, secretAccessKey, bucket };
  }
  return null;
}

export function isR2Configured(): boolean {
  return loadConfig() !== null;
}

let cachedClient: { client: S3Client; bucket: string } | null = null;
function client(): { client: S3Client; bucket: string } {
  const cfg = loadConfig();
  if (!cfg) throw new Error("Cloudflare R2 is not configured");
  if (!cachedClient) {
    cachedClient = {
      bucket: cfg.bucket,
      client: new S3Client({
        region: "auto",
        endpoint: `https://${cfg.accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: cfg.accessKeyId,
          secretAccessKey: cfg.secretAccessKey,
        },
      }),
    };
  }
  return cachedClient;
}

// One "folder" (key prefix) per event, named after the event for easy browsing
// in the dashboard. The event id is appended to guarantee uniqueness (two events
// can share a name). fetch()/remove() use the stored refs, so only new uploads
// adopt this scheme.
function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "event"
  );
}

function eventFolder(event: EventRow): string {
  return `events/${slugify(event.name)}-${event.id}`;
}

/** "Frameday Cloud" backed by Cloudflare R2 object storage. */
export const r2Provider: StorageProvider = {
  kind: "r2",

  async store(event: EventRow, photoId, image: ProcessedImage): Promise<StoredRefs> {
    const { client: s3, bucket } = client();
    const folder = eventFolder(event);
    const fk = `${folder}/${photoId}.jpg`;
    const tk = `${folder}/${photoId}.thumb.webp`;
    await Promise.all([
      s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: fk,
          Body: image.full,
          ContentType: image.mime,
        }),
      ),
      s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: tk,
          Body: image.thumb,
          ContentType: "image/webp",
        }),
      ),
    ]);
    return { fullRef: fk, thumbRef: tk };
  },

  async fetch(_event: EventRow, photo: PhotoRow, size): Promise<FetchedImage> {
    const { client: s3, bucket } = client();
    const key = size === "thumb" ? photo.thumb_ref : photo.full_ref;
    if (!key) throw new Error("Photo has no R2 key");
    const res = await s3.send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    const bytes = await res.Body!.transformToByteArray();
    return {
      data: Buffer.from(bytes),
      contentType: size === "thumb" ? "image/webp" : photo.mime,
    };
  },

  async remove(_event: EventRow, photo: PhotoRow): Promise<void> {
    const { client: s3, bucket } = client();
    await Promise.allSettled(
      [photo.full_ref, photo.thumb_ref]
        .filter((k): k is string => !!k)
        .map((Key) =>
          s3.send(new DeleteObjectCommand({ Bucket: bucket, Key })),
        ),
    );
  },
};
