"use client";
import { AnimatePresence, motion } from "motion/react";
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Batch, Book } from "@/lib/types";
import { thumbUrl } from "@/lib/media";
import { Btn, Icon } from "./Btn";

export type Filter = "all" | Batch | "kept";
type Sort = "shelf" | "title";

/** Little paper sparks that fly out of the heart when a book is first kept. */
function Sparks({ onDone }: { onDone: () => void }) {
  const dots = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.4, d = 20 + (i % 3) * 7;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 4, r: i % 2 ? 3 : 4.5, c: i % 2 ? "#ffd23f" : "#ff7a5c" };
  }), []);
  return (
    <span className="sparks" aria-hidden="true">
      {dots.map((d, i) => (
        <motion.span key={i} className="spark" style={{ width: d.r, height: d.r, background: d.c }}
          initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
          animate={{ x: d.x, y: d.y, scale: 1, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          onAnimationComplete={i === dots.length - 1 ? onDone : undefined} />
      ))}
    </span>
  );
}

const Card = memo(function Card({ book, i, kept, onOpen, onKeep }: {
  book: Book; i: number; kept: boolean; onOpen: (b: Book) => void; onKeep: (b: Book) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spark, setSpark] = useState(0);
  const tilt = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ref.current.style.setProperty("--ry", `${(x - 0.5) * 34}deg`);
    ref.current.style.setProperty("--rx", `${(0.5 - y) * 24}deg`);
    ref.current.style.setProperty("--sx", `${x * 100}%`);
    ref.current.style.setProperty("--sy", `${y * 100}%`);
  };
  const rest = () => {
    ref.current?.style.removeProperty("--ry");
    ref.current?.style.removeProperty("--rx");
  };
  const col = i % 6;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 130, rotateX: -65, rotateZ: (col - 2.5) * 3, scale: 0.7 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateZ: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.4, rotateY: 80, transition: { duration: 0.22 } }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ type: "spring", stiffness: 120, damping: 17, delay: col * 0.045 }}
      className="card"
    >
      <div ref={ref} className="card-stage" onPointerMove={tilt} onPointerLeave={rest}>
        <button type="button" className="book3d" onClick={() => onOpen(book)} aria-label={`Open ${book.title}`} style={{ "--cloth": book.color } as CSSProperties}>
          <span className="book3d-back" /><span className="book3d-pages" /><span className="book3d-foot" />
          <span className="book3d-leaf" />
          <span className="book3d-front">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumbUrl(book)} alt="" loading="lazy" decoding="async" width={464} height={576} />
            <span className="book3d-shine" />
          </span>
        </button>
      </div>
      <div className="card-caption">
        <span>{book.title}</span>
        <button
          type="button"
          className="keep"
          aria-pressed={kept}
          aria-label={`${kept ? "Stop keeping" : "Keep"} ${book.title}`}
          onClick={() => { if (!kept) setSpark((s) => s + 1); onKeep(book); }}
        >
          {spark > 0 && <Sparks key={spark} onDone={() => setSpark(0)} />}
          <motion.span key={String(kept)} initial={{ scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
            <Icon name="heart" filled={kept} />
          </motion.span>
        </button>
      </div>
    </motion.li>
  );
});

export function Shelf({ books, kept, filter, setFilter, onOpen, onKeep, onZip, zipLabel }: {
  books: Book[]; kept: Set<string>; filter: Filter; setFilter: (f: Filter) => void;
  onOpen: (b: Book, list: Book[]) => void; onKeep: (b: Book) => void; onZip: (list: Book[], name: string) => void; zipLabel: string | null;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("shelf");
  const input = useRef<HTMLInputElement>(null);
  const q = useDeferredValue(query).trim().toLowerCase();
  const list = useMemo(() => {
    const words = q.replace(/['’]/g, "").split(/\s+/).filter(Boolean);
    const out = books.filter((b) => (filter === "all" || (filter === "kept" ? kept.has(b.id) : b.batch === filter)) && words.every((w) => b.title.toLowerCase().replace(/['’]/g, "").includes(w)));
    return sort === "title" ? [...out].sort((a, b) => a.title.localeCompare(b.title)) : out;
  }, [books, kept, filter, q, sort]);
  const latest = useRef(list);
  useEffect(() => { latest.current = list; }, [list]);
  const onOpenRef = useRef(onOpen);
  useEffect(() => { onOpenRef.current = onOpen; }, [onOpen]);
  const open = useMemo(() => (b: Book) => onOpenRef.current(b, latest.current), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "/" || (e.target as HTMLElement).closest("input,[role=dialog]") || document.querySelector("dialog[open], [role=dialog]")) return;
      e.preventDefault(); input.current?.scrollIntoView({ block: "center" }); input.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const tabs: [Filter, string, number][] = [
    ["all", "All", books.length], ["night", "Night", books.filter((b) => b.batch === "night").length],
    ["day", "Day", books.filter((b) => b.batch === "day").length], ["kept", "Kept", kept.size],
  ];
  const reset = () => { setQuery(""); setFilter("all"); };
  return (
    <div className="shelf">
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filter books">
          {tabs.map(([id, label, n]) => (
            <button key={id} type="button" aria-pressed={filter === id} aria-label={`${label}, ${n} ${n === 1 ? "book" : "books"}`} onClick={() => setFilter(id)}>
              {filter === id && <motion.span layoutId="tab" className="tab-pill" transition={{ type: "spring", stiffness: 430, damping: 30 }} />}
              <span className="tab-text">{label} <small>{n}</small></span>
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr-only">Search titles</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg>
          <input ref={input} type="search" placeholder="Search titles" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Btn variant="plate" size="sm" className="tool" onClick={() => setSort(sort === "shelf" ? "title" : "shelf")}>
          {sort === "shelf" ? "Shelf order" : "A to Z"}
        </Btn>
        <Btn variant="primary" size="sm" className="tool" disabled={!list.length || !!zipLabel} onClick={() => onZip(list, `book-storage-${q ? "search" : filter}`)}>
          <Icon name="download" />{zipLabel ?? `ZIP · ${list.length}`}
        </Btn>
      </div>
      <p className="sr-only" role="status">{list.length} books shown</p>
      <ul className="grid-books">
        <AnimatePresence mode="popLayout">
          {list.map((b, i) => <Card key={b.id} book={b} i={i} kept={kept.has(b.id)} onOpen={open} onKeep={onKeep} />)}
        </AnimatePresence>
      </ul>
      {!list.length && (
        <motion.div className="empty" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h3>{filter === "kept" && !q ? "Nothing kept yet" : `No titles match “${query.trim()}”`}</h3>
          <p>{filter === "kept" && !q ? "Press the heart under any book and it will wait for you here." : "Try fewer letters, or look across every shelf."}</p>
          <Btn variant="primary" onClick={reset}>Show all books</Btn>
        </motion.div>
      )}
    </div>
  );
}
