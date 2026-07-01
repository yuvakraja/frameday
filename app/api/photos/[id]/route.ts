import { NextResponse } from "next/server";
import { getEvent, getPhoto, deletePhoto } from "@/lib/events";
import { providerFor } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const photo = getPhoto(id);
  if (!photo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const event = getEvent(photo.event_id);
  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const size = new URL(req.url).searchParams.get("size") === "thumb"
    ? "thumb"
    : "full";

  try {
    const { data, contentType } = await providerFor(event).fetch(
      event,
      photo,
      size,
    );
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(data.length),
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const photo = getPhoto(id);
  if (!photo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const event = getEvent(photo.event_id);
  const key = req.headers.get("x-organizer-key");
  if (!event || !key || key !== event.organizer_key) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  deletePhoto(id);
  await providerFor(event).remove(event, photo);
  return NextResponse.json({ ok: true });
}
