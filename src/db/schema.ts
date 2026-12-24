import { index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const books = pgTable("books", {
  id: text("id").primaryKey(),
  batch: text("batch", { enum: ["night", "day"] }).notNull(),
  position: integer("position").notNull(),
  title: text("title").notNull(),
  file: text("file").notNull(),
  bytes: integer("bytes").notNull(),
  color: text("color").notNull(),
});

/** Books a visitor has kept. Visitors are anonymous, identified by a cookie. */
export const keeps = pgTable(
  "keeps",
  {
    visitorId: text("visitor_id").notNull(),
    bookId: text("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.visitorId, t.bookId] }), index("keeps_visitor_idx").on(t.visitorId)],
);
