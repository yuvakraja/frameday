import { NextResponse } from "next/server";
import { ZipArchive } from "archiver";
import { getEvent, listPhotos } from "@/lib/events";
import { providerFor } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeName(s: string): string {
  return s.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 40) || "guest";
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const url = new URL(req.url);
  const byUploader = url.searchParams.get("uploader");
  const byTag = url.searchParams.get("tag");

  let photos = listPhotos(id);
  if (byUploader) photos = photos.filter((p) => p.uploader === byUploader);
  if (byTag)
    photos = photos.filter((p) => (p.tags ? p.tags.split(",") : []).includes(byTag));

  if (photos.length === 0) {
    return NextResponse.json({ error: "No photos to download" }, { status: 404 });
  }

  const provider = providerFor(event);
  const archive = new ZipArchive({ zlib: { level: 6 } });

  const stream = new ReadableStream({
    start(controller) {
      archive.on("data", (chunk: Buffer) =>
        controller.enqueue(new Uint8Array(chunk)),
      );
      archive.on("end", () => controller.close());
      archive.on("error", (err: Error) => controller.error(err));

      (async () => {
        let seq = 1;
        for (const photo of photos) {
          try {
            const { data } = await provider.fetch(event, photo, "full");
            const who = safeName(photo.uploader ?? "guest");
            const n = String(seq).padStart(3, "0");
            archive.append(data, { name: `${n}_${who}.jpg` });
          } catch {
            // skip a photo we can't fetch rather than failing the whole zip
          }
          seq++;
        }
        archive.finalize();
      })();
    },
  });

  const base = safeName(event.name);
  const suffix = byUploader
    ? `_${safeName(byUploader)}`
    : byTag
      ? `_${safeName(byTag)}`
      : "";

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${base}${suffix}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
