import { NextResponse } from "next/server";
import { getEvent, listPhotos } from "@/lib/events";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const rows = listPhotos(id);
  const photos = rows.map((p) => ({
    id: p.id,
    width: p.width,
    height: p.height,
    uploader: p.uploader,
    caption: p.caption,
    tags: p.tags ? p.tags.split(",") : [],
    createdAt: p.created_at,
  }));

  // Facets for the gallery's "view by name / tag" filters.
  const uploaders = Array.from(
    new Set(rows.map((p) => p.uploader).filter((u): u is string => !!u)),
  ).sort();
  const tags = Array.from(
    new Set(rows.flatMap((p) => (p.tags ? p.tags.split(",") : []))),
  ).sort();

  return NextResponse.json({
    id: event.id,
    name: event.name,
    coverPhotoId: event.cover_photo_id,
    createdAt: event.created_at,
    count: photos.length,
    facets: { uploaders, tags },
    photos,
  });
}
