import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { books, keeps } from "@/db/schema";
import catalogue from "@/data/library.json";
import type { Book } from "./types";

export const VISITOR_COOKIE = "bs_visitor";
const seedRows = (catalogue as Book[]).map((b, position) => ({ ...b, position }));
let seeded: Promise<unknown> | null = null;

/** Fresh databases start empty, so create the tables from src/db/schema.ts if nobody has pushed them yet. */
async function createTables() {
  if (!db) throw new Error("DATABASE_URL is not configured");
  await db.execute(sql`
    create table if not exists books (
      id text primary key,
      batch text not null,
      position integer not null,
      title text not null,
      file text not null,
      bytes integer not null,
      color text not null
    )
  `);
  await db.execute(sql`
    create table if not exists keeps (
      visitor_id text not null,
      book_id text not null,
      created_at timestamp with time zone not null default now(),
      constraint keeps_visitor_id_book_id_pk primary key (visitor_id, book_id),
      constraint keeps_book_id_books_id_fk foreign key (book_id) references books(id) on delete cascade
    )
  `);
  await db.execute(sql`create index if not exists keeps_visitor_idx on keeps (visitor_id)`);
}

/** The catalogue file is the source of truth; mirror it into Postgres once per process. */
export function ensureSeeded() {
  if (!db) return Promise.reject(new Error("DATABASE_URL is not configured"));
  const client = db;
  seeded ??= createTables()
    .then(() =>
      client
        .insert(books)
        .values(seedRows)
        .onConflictDoUpdate({
          target: books.id,
          set: {
            batch: sql`excluded.batch`,
            title: sql`excluded.title`,
            position: sql`excluded.position`,
            file: sql`excluded.file`,
            bytes: sql`excluded.bytes`,
            color: sql`excluded.color`,
          },
        }),
    )
    .catch((e) => {
      seeded = null;
      throw e;
    });
  return seeded;
}

const localLibrary = { books: catalogue as Book[], kept: [] as string[], serverKeeps: false };

export async function getLibrary(visitorId?: string) {
  if (!db) return localLibrary;
  try {
    await ensureSeeded();
    const [rows, mine] = await Promise.all([
      db.select().from(books).orderBy(asc(books.position)),
      visitorId ? db.select({ id: keeps.bookId }).from(keeps).where(eq(keeps.visitorId, visitorId)) : [],
    ]);
    // Atlas positions never shift, even while two versions share a database.
    const byId = new Map(rows.map((r) => [r.id, r]));
    const known = new Set(seedRows.map((b) => b.id));
    return {
      books: localLibrary.books.map((b) => {
        const r = byId.get(b.id);
        return r && r.file === b.file && r.batch === b.batch && r.bytes === b.bytes ? { ...b, title: r.title, color: r.color } : b;
      }),
      kept: mine.map((k) => k.id).filter((id) => known.has(id)),
      serverKeeps: true,
    };
  } catch {
    console.warn("Using the bundled catalogue and browser favourites while PostgreSQL is unavailable.");
    return localLibrary;
  }
}
