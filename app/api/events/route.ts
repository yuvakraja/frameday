import { NextResponse } from "next/server";
import { createEvent } from "@/lib/events";
import { currentUser } from "@/lib/auth";
import { rateLimit, tooManyRequests } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to create an event." },
      { status: 401 },
    );
  }

  // Limit event creation per account: 20 per hour.
  const limit = rateLimit(`create-event:${user.id}`, 20, 60 * 60_000);
  if (!limit.ok) return tooManyRequests(limit.retryAfter);

  let name = "";
  try {
    const body = await req.json();
    name = typeof body?.name === "string" ? body.name : "";
  } catch {
    /* empty / invalid body — fall back to a default name */
  }

  const event = createEvent({ name, userId: user.id });
  return NextResponse.json(
    {
      id: event.id,
      name: event.name,
      organizerKey: event.organizer_key,
      createdAt: event.created_at,
    },
    { status: 201 },
  );
}
