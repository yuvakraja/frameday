import { NextResponse } from "next/server";
import {
  getEvent,
  insertPhoto,
  newId,
  normaliseTags,
  photoCount,
  MAX_PHOTOS_PER_EVENT,
} from "@/lib/events";
import type { PhotoRow } from "@/lib/db";
import {
  MAX_FILES_PER_UPLOAD,
  MAX_UPLOAD_BYTES,
  extForMime,
  processImage,
  providerFor,
} from "@/lib/storage";
import { clientIp } from "@/lib/http";
import { rateLimit, tooManyRequests } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  // Throttle guest uploads: 60 upload requests per IP per 5 minutes.
  const limit = rateLimit(`upload:${clientIp(req)}`, 60, 5 * 60_000);
  if (!limit.ok) return tooManyRequests(limit.retryAfter);

  // Per-event ceiling so one event can't fill the disk / bucket.
  const existing = photoCount(id);
  if (existing >= MAX_PHOTOS_PER_EVENT) {
    return NextResponse.json(
      { error: "This event has reached its photo limit." },
      { status: 409 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload (expected multipart form data)." },
      { status: 400 },
    );
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }
  if (files.length > MAX_FILES_PER_UPLOAD) {
    return NextResponse.json(
      { error: `Too many files at once (max ${MAX_FILES_PER_UPLOAD}).` },
      { status: 400 },
    );
  }

  const uploader = (form.get("uploader") as string | null)?.slice(0, 60) || null;
  const caption = (form.get("caption") as string | null)?.slice(0, 200) || null;
  const tags = normaliseTags(form.get("tags") as string | null);

  const provider = providerFor(event);
  const created: string[] = [];
  const errors: string[] = [];
  let remaining = MAX_PHOTOS_PER_EVENT - existing;

  for (const file of files) {
    if (remaining <= 0) {
      errors.push(`${file.name}: event photo limit reached`);
      continue;
    }
    if (!extForMime(file.type)) {
      errors.push(`${file.name}: unsupported type (${file.type || "unknown"})`);
      continue;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      errors.push(`${file.name}: too large (max 25 MB)`);
      continue;
    }

    try {
      const photoId = newId();
      const image = await processImage(Buffer.from(await file.arrayBuffer()));
      const refs = await provider.store(event, photoId, image);
      const row: PhotoRow = {
        id: photoId,
        event_id: id,
        ext: image.ext,
        mime: image.mime,
        width: image.width,
        height: image.height,
        size: image.size,
        uploader,
        caption,
        tags,
        full_ref: refs.fullRef,
        thumb_ref: refs.thumbRef,
        created_at: Date.now(),
      };
      insertPhoto(row);
      created.push(photoId);
      remaining -= 1;
    } catch (e) {
      console.error(`upload failed for event ${id}:`, e);
      errors.push(
        `${file.name}: ${e instanceof Error ? e.message : "could not store image"}`,
      );
    }
  }

  const status = created.length > 0 ? 201 : 400;
  return NextResponse.json({ created, errors }, { status });
}
