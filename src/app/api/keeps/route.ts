import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db, hasDatabase } from "@/db";
import { keeps } from "@/db/schema";
import catalogue from "@/data/library.json";
import { ensureSeeded, setMemoryKeep, VISITOR_COOKIE } from "@/lib/library";

const ids = new Set(catalogue.map((b) => b.id));

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { bookId?: unknown; kept?: unknown } | null;
  if (typeof body?.bookId !== "string" || !ids.has(body.bookId) || typeof body.kept !== "boolean") {
    return Response.json({ error: "Expected a known bookId and a boolean kept." }, { status: 400 });
  }
  const jar = await cookies();
  let visitorId = jar.get(VISITOR_COOKIE)?.value;
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    jar.set(VISITOR_COOKIE, visitorId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  const bookId = body.bookId;
  if (!hasDatabase) {
    setMemoryKeep(visitorId, bookId, body.kept);
    return Response.json({ ok: true, stored: "memory" });
  }
  try {
    await ensureSeeded();
    if (body.kept) {
      await db!.insert(keeps).values({ visitorId, bookId: body.bookId }).onConflictDoNothing();
    } else {
      await db!.delete(keeps).where(and(eq(keeps.visitorId, visitorId), eq(keeps.bookId, bookId)));
    }
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Could not save keep", e);
    return Response.json({ error: "Could not save." }, { status: 500 });
  }
}
