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
  await db.execute(sql`
    create table if not exists books (
      id text primary key, batch text not null, position integer not null, title text not null,
      file text not null, bytes integer not null, color text not null
    );
    create table if not exists keeps (
      visitor_id text not null, book_id text not null,
      created_at timestamp with time zone not null default now(),
      constraint keeps_visitor_id_book_id_pk primary key (visitor_id, book_id),
      constraint keeps_book_id_books_id_fk foreign key (book_id) references books(id) on delete cascade
    );
    create index if not exists keeps_visitor_idx on keeps (visitor_id);`);
}

/** The catalogue file is the source of truth; mirror it into Postgres once per process. */
export function ensureSeeded() {
  seeded ??= createTables()
    .then(() => db.insert(books)
    .values(seedRows)
    .onConflictDoUpdate({
      target: books.id,
      set: {
        title: sql`excluded.title`,
        position: sql`excluded.position`,
        file: sql`excluded.file`,
        bytes: sql`excluded.bytes`,
        color: sql`excluded.color`,
      },
    }))
    .catch((e) => {
      seeded = null;
      throw e;
    });
  return seeded;
}

export async function getLibrary(visitorId?: string): Promise<{ books: Book[]; kept: string[] }> {
  try {
    await ensureSeeded();
    const [rows, mine] = await Promise.all([
      db.select().from(books).orderBy(asc(books.position)),
      visitorId ? db.select({ id: keeps.bookId }).from(keeps).where(eq(keeps.visitorId, visitorId)) : [],
    ]);
    // Atlas tiles are indexed by catalogue order, so ignore rows the atlas does not contain.
    const known = new Set(seedRows.map((b) => b.id));
    return {
      books: rows.filter((r) => known.has(r.id)).map(({ position: _position, ...b }) => b),
      kept: mine.map((k) => k.id),
    };
  } catch (e) {
    console.error("Library database unavailable, serving the bundled catalogue", e);
    return { books: catalogue as Book[], kept: [] };
  }
}
