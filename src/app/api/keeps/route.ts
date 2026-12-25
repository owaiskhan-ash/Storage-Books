import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { keeps } from "@/db/schema";
import catalogue from "@/data/library.json";
import { ensureSeeded, VISITOR_COOKIE } from "@/lib/library";

const ids = new Set(catalogue.map((b) => b.id));

const VISITOR_ID_RE = /^[0-9a-f-]{8,128}$/i;

export async function POST(req: Request) {
  if (!db) {
    return Response.json({ error: "Database is not configured." }, { status: 503 });
  }
  const body = (await req.json().catch(() => null)) as { bookId?: unknown; kept?: unknown } | null;
  if (typeof body?.bookId !== "string" || !ids.has(body.bookId) || typeof body.kept !== "boolean") {
    return Response.json({ error: "Expected a known bookId and a boolean kept." }, { status: 400 });
  }
  const jar = await cookies();
  const existing = jar.get(VISITOR_COOKIE)?.value;
  let visitorId = existing && VISITOR_ID_RE.test(existing) ? existing : "";
  if (!visitorId) {
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
    visitorId = crypto.randomUUID();
    jar.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  try {
    await ensureSeeded();
    if (body.kept) {
      await db.insert(keeps).values({ visitorId, bookId: body.bookId }).onConflictDoNothing();
    } else {
      await db.delete(keeps).where(and(eq(keeps.visitorId, visitorId), eq(keeps.bookId, body.bookId)));
    }
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Could not save keep", e);
    return Response.json({ error: "Could not save." }, { status: 500 });
  }
}
