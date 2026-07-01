import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { activeBackend } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Liveness/readiness probe: confirms the DB answers a trivial query. */
export async function GET() {
  try {
    getDb().prepare("SELECT 1").get();
    return NextResponse.json({
      status: "ok",
      storage: activeBackend(),
      time: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}
