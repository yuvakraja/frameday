import { NextResponse } from "next/server";
import { signup, createSession, SESSION_COOKIE } from "@/lib/auth";
import { clientIp } from "@/lib/http";
import { rateLimit, tooManyRequests } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Cap account creation: 5 signups per IP per hour.
  const limit = rateLimit(`signup:${clientIp(req)}`, 5, 60 * 60_000);
  if (!limit.ok) return tooManyRequests(limit.retryAfter);

  let body: { name?: string; email?: string; password?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* invalid body */
  }

  const result = signup(body.name ?? "", body.email ?? "", body.password ?? "");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const { token, expires } = createSession(result.user.id);
  const res = NextResponse.json({ user: result.user }, { status: 201 });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
  return res;
}
