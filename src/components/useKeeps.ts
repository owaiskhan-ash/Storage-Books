"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Book } from "@/lib/types";

const STORAGE = "book-storage.kept.v1";
export function useKeeps(books: Book[], initial: string[], server: boolean, report: (s: string) => void) {
  const [kept, setKept] = useState(() => new Set(initial));
  const current = useRef(kept);
  const confirmed = useRef(new Set(initial));
  const saves = useRef(Promise.resolve());
  const lastAction = useRef(new Map<string, number>());

  useEffect(() => {
    if (server) return;
    const acceptable = new Set(books.map(b => b.id));
    const read = () => {
      try {
        const list: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? "[]");
        if (!Array.isArray(list)) return;
        const next = new Set<string>(list.filter(id => typeof id === "string" && acceptable.has(id)));
        current.current = next;
        setKept(next);
      } catch { /* In private browsing this tab can still remember favourites. */ }
    };
    const sync = (e: StorageEvent) => { if (e.key === STORAGE) read(); };
    read();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [books, server]);

  const toggle = useCallback((book: Book) => {
    const id = book.id;
    const wanted = !current.current.has(id);
    const apply = (on: boolean) => {
      const next = new Set(current.current);
      if (on) next.add(id); else next.delete(id);
      current.current = next;
      setKept(next);
    };
    apply(wanted);
    if (!server) {
      try { localStorage.setItem(STORAGE, JSON.stringify([...current.current])); }
      catch { report("Browser storage is blocked. Favourites will last for this tab only."); }
      return;
    }
    // Serialize even the first pair of clicks: the visitor cookie doesn't exist
    // until the first save returns. Never undo a newer click on a failed request.
    const action = (lastAction.current.get(id) ?? 0) + 1;
    lastAction.current.set(id, action);
    saves.current = saves.current.then(async () => {
      try {
        const response = await fetch("/api/keeps", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ bookId: id, kept: wanted }),
        });
        if (!response.ok) throw new Error("Save failed");
        if (wanted) confirmed.current.add(id); else confirmed.current.delete(id);
      } catch {
        if (lastAction.current.get(id) === action) {
          apply(confirmed.current.has(id));
          report(`Could not save ${book.title}. Check your connection and try again.`);
        }
      }
    });
  }, [server, report]);
  return { kept, toggle };
}
