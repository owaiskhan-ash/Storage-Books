"use client";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { coverUrl, originalUrl, type Book, type Sky } from "@/lib/types";
import { world } from "@/lib/world";
import { downloadZip } from "@/lib/zip";
import { Btn, BtnLink, Icon, type IconName } from "./Btn";
import { Shelf, type Filter } from "./Shelf";

const World = dynamic(() => import("./scene/World"), { ssr: false });

const CHAPTERS: { id: string; label: string; icon: IconName }[] = [
  { id: "night", label: "Night", icon: "moon" },
  { id: "day", label: "Day", icon: "sun" },
  { id: "library", label: "Shelf", icon: "grid" },
];

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.error("3D scene failed", e); this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const ease = [0.16, 1, 0.3, 1] as const;

/** Lettering that stands up off the page like a pop-up. */
function PopUp({ text, as: Tag = "h2", show = true, delay = 0 }: { text: string; as?: "h1" | "h2"; show?: boolean; delay?: number }) {
  let n = 0;
  return (
    <Tag className="popup" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true" className="word">
          {[...word].map((ch, c) => {
            const d = delay + n++ * 0.035;
            const to = { rotateX: 0, y: "0%", opacity: 1 };
            return (
              <motion.span key={c} initial={{ rotateX: -105, y: "45%", opacity: 0 }}
                {...(Tag === "h1" ? { animate: show ? to : undefined } : { whileInView: to, viewport: { amount: 0.6 } })}
                transition={{ type: "spring", stiffness: 150, damping: 12, delay: d }}>{ch}</motion.span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

const Rise = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay }}>{children}</motion.div>
);

export default function App({ books, initialKept }: { books: Book[]; initialKept: string[] }) {
  const [gl, setGl] = useState<"checking" | "on" | "off">("checking");
  const [ready, setReady] = useState(false);
  const [sky, setSky] = useState<Sky>("dusk");
  const [chapter, setChapter] = useState("top");
  const [calm, setCalm] = useState(false);
  const [filter, setFilterState] = useState<Filter>("all");
  const [kept, setKept] = useState(() => new Set(initialKept));
  const [viewing, setViewing] = useState<{ book: Book; list: Book[] } | null>(null);
  const [coverOpen, setCoverOpen] = useState(false);
  const [hover, setHover] = useState<Book | null>(null);
  const [zip, setZip] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const tag = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- browser capabilities are only known after mount */
    const probe = document.createElement("canvas").getContext("webgl2");
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    setGl(probe ? "on" : "off");
    if (!probe) setReady(true);
    const saved = localStorage.getItem("calm");
    setCalm(saved ? saved === "1" : matchMedia("(prefers-reduced-motion: reduce)").matches);
    /* eslint-enable react-hooks/set-state-in-effect */
    const move = (e: globalThis.PointerEvent) => {
      world.pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      if (tag.current) tag.current.style.transform = `translate3d(${Math.min(e.clientX + 18, innerWidth - 270)}px, ${e.clientY + 18}px, 0)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useEffect(() => { world.motion = calm ? 0 : 1; }, [calm]);
  useEffect(() => { document.body.style.cursor = hover ? "pointer" : ""; }, [hover]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 5000);
    return () => clearTimeout(t);
  }, [note]);
  // which chapter is in the middle of the screen, so the dock and the nav can mark it
  useEffect(() => {
    const sections = CHAPTERS.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setChapter(e.target.id);
    }, { rootMargin: "-45% 0px -45% 0px" });
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const fail = useCallback(() => { setGl("off"); setReady(true); }, []);
  const onReady = useCallback(() => setReady(true), []);
  const setFilter = useCallback((f: Filter) => { setFilterState(f); world.libraryMood = f === "night" || f === "day" ? f : "dusk"; }, []);

  const keep = useCallback(async (b: Book) => {
    const on = !kept.has(b.id);
    const apply = (v: boolean) => setKept((k) => { const n = new Set(k); if (v) n.add(b.id); else n.delete(b.id); return n; });
    apply(on);
    try {
      const r = await fetch("/api/keeps", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bookId: b.id, kept: on }) });
      if (!r.ok) throw new Error(String(r.status));
    } catch {
      apply(!on); setNote(`${b.title} was not saved. Check your connection and press the heart again.`);
    }
  }, [kept]);

  const makeZip = useCallback(async (list: Book[], name: string) => {
    setZip("Packing 0%");
    try { await downloadZip(list, name, (d, t) => setZip(`Packing ${Math.round((d / t) * 100)}%`)); setNote(`${list.length} covers downloaded.`); }
    catch { setNote("The ZIP did not finish. Check your connection and try again."); }
    finally { setZip(null); }
  }, []);

  const open = useCallback((book: Book, list: Book[]) => {
    returnFocus.current = document.activeElement as HTMLElement;
    setHover(null); setCoverOpen(false); setViewing({ book, list });
  }, []);
  const pick = useCallback((b: Book) => open(b, books.filter((x) => (world.p > 0.5 ? x.batch === b.batch : true))), [open, books]);
  const close = useCallback(() => { setViewing(null); setCoverOpen(false); setTimeout(() => returnFocus.current?.focus?.({ preventScroll: true }), 30); }, []);
  const step = useCallback((d: number) => {
    setCoverOpen(false);
    setViewing((v) => { if (!v) return v; const i = v.list.findIndex((b) => b.id === v.book.id); return { ...v, book: v.list[(i + d + v.list.length) % v.list.length] }; });
  }, []);

  const go = useCallback((id: string) => document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" }), [calm]);
  const night = books.filter((b) => b.batch === "night"), day = books.filter((b) => b.batch === "day");
  const batchPanel = (id: "night" | "day", list: Book[], title: string, body: string) => (
    <section id={id} className={`chapter ${id}`}>
      <div className="pin">
        <PopUp text={title} />
        <Rise delay={0.25}><p>{body}</p></Rise>
        <Rise delay={0.4} className="actions">
          <Btn variant="primary" onClick={() => { setFilter(id); go("library"); }}>See the {id} shelf<Icon name="down" /></Btn>
          <Btn variant="plate" disabled={!!zip} onClick={() => makeZip(list, `25-december-${id}`)}>
            <Icon name="download" />{zip ?? `Download all ${list.length}`}
          </Btn>
        </Rise>
      </div>
    </section>
  );

  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <div className="app" data-sky={sky} data-calm={calm || undefined} data-viewing={viewing ? "" : undefined}>
        <div className="world" aria-hidden="true">
          {gl === "on" && (
            <SceneBoundary onFail={fail}>
              <World books={books} viewing={viewing?.book ?? null} coverOpen={coverOpen} onPick={pick} onHover={setHover} onSky={setSky} onReady={onReady} onLost={fail} />
            </SceneBoundary>
          )}
        </div>
        <AnimatePresence>
          {!ready && <motion.div className="loading" role="status" exit={{ opacity: 0 }} transition={{ duration: 0.9 }}><span>Opening the book…</span></motion.div>}
        </AnimatePresence>

        <div className="page" inert={!!viewing}>
          <a className="skip" href="#library">Skip to the books</a>
          <header className="bar">
            <button type="button" className="brand" onClick={() => go("top")}>
              <span className="brand-mark" aria-hidden="true">BS</span>Book Storage
            </button>
            <nav className="nav" aria-label="Chapters">
              {CHAPTERS.map((c) => (
                <Btn key={c.id} variant={chapter === c.id ? "primary" : "plate"} size="sm" onClick={() => go(c.id)}>
                  <Icon name={c.icon} /><span>{c.id === "library" ? "All books" : c.label}</span>
                </Btn>
              ))}
            </nav>
            <Btn variant="plate" size="sm" className="calm" pressed={calm} onClick={() => { localStorage.setItem("calm", calm ? "0" : "1"); setCalm(!calm); }}>
              <Icon name={calm ? "play" : "pause"} />
              <span className="wide-only">{calm ? "Play motion" : "Pause motion"}</span>
              <span className="narrow-only">Motion</span>
            </Btn>
          </header>

          <main>
            <section id="top" className="chapter hero">
              <div className="pin">
                <PopUp as="h1" text="Book Storage" show={ready} delay={calm || gl === "off" ? 0 : 2.6} />
                <motion.div initial={{ opacity: 0, y: 36 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.9, ease, delay: calm ? 0 : 3.3 }}>
                  <p>{books.length} picture books, collected on one December day and let loose. Catch one as it flies by, or scroll to follow them into the night.</p>
                  <div className="actions"><Btn variant="primary" size="lg" onClick={() => go("library")}>Browse all {books.length}<Icon name="down" /></Btn></div>
                </motion.div>
              </div>
            </section>
            {batchPanel("night", night, "The night shelf", `${night.length} books filed after dark on 25 December. Tonight they circle the moon.`)}
            {batchPanel("day", day, "The day shelf", `${day.length} more arrived in daylight, and every one of them has learned to fly.`)}
            <section id="library" className="library">
              <PopUp text="Every book, back on the shelf" />
              <Shelf books={books} kept={kept} filter={filter} setFilter={setFilter} onOpen={open} onKeep={keep} onZip={makeZip} zipLabel={zip} />
            </section>
          </main>

          <nav className="dock" aria-label="Jump to a chapter">
            <div className="dock-inner">
              {CHAPTERS.map((c) => (
                <Btn key={c.id} variant={chapter === c.id ? "primary" : "plate"} className="dockkey" onClick={() => go(c.id)}>
                  <Icon name={c.icon} /><span>{c.label}</span>
                </Btn>
              ))}
            </div>
          </nav>
        </div>

        <div ref={tag} className="tag" data-on={hover && !viewing ? "" : undefined} aria-hidden="true"><span>{hover?.title}</span></div>
        <AnimatePresence>
          {viewing && (
            <Reader key="reader" book={viewing.book} list={viewing.list} flat={gl === "off"} kept={kept.has(viewing.book.id)} coverOpen={coverOpen}
              onCover={() => setCoverOpen((o) => !o)} onKeep={keep} onClose={close} onStep={step} />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {note && <motion.div className="toast" role="status" initial={{ y: 80, opacity: 0, rotateX: -60 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: 60, opacity: 0 }}>{note}</motion.div>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function Reader({ book, list, flat, kept, coverOpen, onCover, onKeep, onClose, onStep }: {
  book: Book; list: Book[]; flat: boolean; kept: boolean; coverOpen: boolean;
  onCover: () => void; onKeep: (b: Book) => void; onClose: () => void; onStep: (d: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null), closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    const { overflow, paddingRight } = document.body.style, gap = innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden"; document.body.style.paddingRight = `${gap}px`;
    return () => { document.body.style.overflow = overflow; document.body.style.paddingRight = paddingRight; };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>("button,a[href]")], a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, onStep]);
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    world.drag.x += dx * 0.009; world.drag.y = Math.max(-1, Math.min(1, world.drag.y + dy * 0.006));
  };
  const up = () => { if (drag.current && drag.current.moved < 6 && !flat) onCover(); drag.current = null; };
  const at = list.findIndex((b) => b.id === book.id) + 1;
  return (
    <motion.div ref={box} className="reader" role="dialog" aria-modal="true" aria-labelledby="reader-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div className="letterbox top" initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.7, ease }} />
      <motion.div className="letterbox bottom" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.7, ease }} />
      <div className="handle" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {flat && <img src={coverUrl(book)} alt={`Cover of ${book.title}`} />}
      </div>
      <div className="reader-text">
        <AnimatePresence mode="wait">
          <motion.div key={book.id} style={{ transformOrigin: "0% 50%" }} initial={{ opacity: 0, rotateY: 55, x: 60 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, rotateY: -35, x: -30, transition: { duration: 0.16 } }} transition={{ type: "spring", stiffness: 130, damping: 18, delay: 0.1 }}>
            <h2 id="reader-title">{book.title}</h2>
            <p>{book.batch === "night" ? "Night" : "Day"} shelf, 25 December. JPEG, {book.bytes > 1e6 ? `${(book.bytes / 1e6).toFixed(1)} MB` : `${Math.round(book.bytes / 1000)} KB`}.</p>
          </motion.div>
        </AnimatePresence>
        <div className="actions">
          {!flat && <Btn variant="primary" onClick={onCover}>{coverOpen ? "Close the book" : "Open the book"}</Btn>}
          <BtnLink variant="plate" href={originalUrl(book)} download={book.file.replace(/^-/, "")}><Icon name="download" />Download cover</BtnLink>
          <Btn variant="plate" pressed={kept} onClick={() => onKeep(book)}>
            <Icon name="heart" filled={kept} />{kept ? "Kept" : "Keep"}
          </Btn>
        </div>
        <div className="pager">
          <Btn variant="plate" size="sm" className="round" onClick={() => onStep(-1)} aria-label="Previous book"><Icon name="left" /></Btn>
          <span className="count">{at} / {list.length}</span>
          <Btn variant="plate" size="sm" className="round" onClick={() => onStep(1)} aria-label="Next book"><Icon name="right" /></Btn>
        </div>
      </div>
      <Btn variant="plate" size="sm" className="round close" ref={closeBtn} onClick={onClose} aria-label="Put the book back"><Icon name="close" /></Btn>
    </motion.div>
  );
}
