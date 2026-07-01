import { NextResponse } from "next/server";
import { login, createSession, SESSION_COOKIE } from "@/lib/auth";
import { clientIp } from "@/lib/http";
import { rateLimit, tooManyRequests } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Throttle credential stuffing: 10 attempts per IP per 5 minutes.
  const limit = rateLimit(`login:${clientIp(req)}`, 10, 5 * 60_000);
  if (!limit.ok) return tooManyRequests(limit.retryAfter);

  let body: { email?: string; password?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* invalid body */
  }

  const result = login(body.email ?? "", body.password ?? "");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const { token, expires } = createSession(result.user.id);
  const res = NextResponse.json({ user: result.user });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
  return res;
}
