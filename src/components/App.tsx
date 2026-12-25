"use client";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { Book, Releases, Sky } from "@/lib/types";
import { coverUrl, originalUrl, needsFiles, prepareFiles } from "@/lib/media";
import { world } from "@/lib/world";
import { downloadZip } from "@/lib/zip";
import { Btn, BtnLink, Icon, type IconName } from "./Btn";
import { Shelf, type Filter } from "./Shelf";
import { useKeeps } from "./useKeeps";
import { WebsiteFiles } from "./WebsiteFiles";
import { BookMark, IllustratedStage, PaperViewer } from "./IllustratedStage";
import Splash from "./Splash";

const World = lazy(() => import("./scene/World"));
const CHAPTERS = [
  { id: "night", label: "Night", icon: "moon" },
  { id: "day", label: "Day", icon: "sun" },
  { id: "library", label: "All books", icon: "grid" },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: IconName }>;
type Chapter = "top" | (typeof CHAPTERS)[number]["id"];
type Renderer = "checking" | "illustrated" | "webgl" | "unavailable";
const ease = [0.16, 1, 0.3, 1] as const;

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function getSetting(name: string) {
  try { return localStorage.getItem(name); } catch { return null; }
}
function saveSetting(name: string, value: string) {
  try { localStorage.setItem(name, value); } catch { /* This tab still responds. */ }
}

function renderer(preferStill: boolean, setEconomy: (on: boolean) => void): Renderer {
  if (location.protocol === "file:" && !window.bookStorageMedia) return "unavailable";
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return "unavailable";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
    const software = /swiftshader|llvmpipe|software|softpipe/i.test(name);
    const capable = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096;
    setEconomy(software);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (!capable) return "unavailable";
    const setting = getSetting("book-storage.renderer");
    if (setting === "webgl" || setting === "illustrated") return setting;
    // In software, composited CSS 3D is much faster than drawing the full scene.
    // The cube switches the interactive library, not the intro film.
    return software || preferStill ? "illustrated" : "webgl";
  } catch { return "unavailable"; }
}

function PopUp({ text }: { text: string }) {
  let n = 0;
  return <h2 className="popup" aria-label={text}>
    {text.split(" ").map((word, w) => (
      <span key={w} aria-hidden="true" className="word">
        {[...word].map((ch, i) => <motion.span key={i}
          initial={{ rotateX: -94, y: "35%", opacity: 0 }} whileInView={{ rotateX: 0, y: "0%", opacity: 1 }}
          viewport={{ once: true }} transition={{ type: "spring", stiffness: 150, damping: 13, delay: n++ * 0.025 }}>{ch}</motion.span>)}
      </span>
    ))}
  </h2>;
}

function Title() {
  return <h1 className="hero-title" aria-label="Book Storage">
    <span aria-hidden="true">Book<svg className="title-magic" viewBox="0 0 90 92" fill="currentColor">
      <path d="M36 13C39 40 42 44 66 48 42 52 39 56 36 83 32 56 29 52 6 48 29 44 32 40 36 13Z"/>
      <path d="M70 0c2 15 4 17 17 19-13 2-15 4-17 19-2-15-4-17-17-19C66 17 68 15 70 0Z"/>
      <path d="M77 58c1.5 10 3 12 12 13-9 2-10.5 3-12 14-1-11-3-12-12-14 9-1 11-3 12-13Z"/>
    </svg></span>
    <span aria-hidden="true">Storage</span>
  </h1>;
}

export default function App({ books, initialKept, serverKeeps = false, releases }: {
  books: Book[]; initialKept: string[]; serverKeeps?: boolean; releases?: Releases;
}) {
  const [engine, setEngine] = useState<Renderer>("checking");
  const [ready, setReady] = useState(false);
  // Identical initial markup on the server and client. Motion preferences are
  // checked before playback so the library never flashes before the film.
  const [opening, setOpening] = useState<"first" | "replay" | null>("first");
  const splash = opening !== null;
  const replayFocus = useRef<HTMLElement | null>(null);
  const replayIntro = () => {
    replayFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpening("replay");
  };
  const dismissIntro = useCallback(() => {
    setOpening(null);
    const target = replayFocus.current;
    replayFocus.current = null;
    if (target) requestAnimationFrame(() => target.focus({preventScroll: true}));
  }, []);
  const [economy, setEconomy] = useState(false);
  const [sky, setSky] = useState<Sky>("dusk");
  const [chapter, setChapter] = useState<Chapter>("top");
  const [calm, setCalm] = useState(false);
  const [filter, setFilterState] = useState<Filter>("all");
  const [shelfKey, setShelfKey] = useState(0);
  const [viewing, setViewing] = useState<{ book: Book; list: Book[] } | null>(null);
  const [coverOpen, setCoverOpen] = useState(false);
  const [hover, setHover] = useState<Book | null>(null);
  const [zip, setZip] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const tag = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const { kept, toggle: keep } = useKeeps(books, initialKept, serverKeeps, setNote);
  const live = engine === "webgl" && ready;
  const isLibrary = chapter === "library";
  const illustratedSky: Sky = chapter === "top" ? "dusk" : chapter === "library" ? (filter === "night" || filter === "day" ? filter : "dusk") : chapter;

  useEffect(() => {
    const saved = getSetting("calm");
    const still = saved === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const init = requestAnimationFrame(() => setCalm(still));
    const move = (e: globalThis.PointerEvent) => {
      world.pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      if (tag.current) tag.current.style.transform = `translate3d(${Math.max(6, Math.min(e.clientX + 18, innerWidth - 270))}px, ${Math.min(e.clientY + 18, innerHeight - 68)}px, 0)`;
      if (stage.current && e.pointerType === "mouse" && world.motion) {
        stage.current.style.setProperty("--fly-x", `${world.pointer.x * 10}px`);
        stage.current.style.setProperty("--fly-y", `${-world.pointer.y * 8}px`);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(init); window.removeEventListener("pointermove", move); };
  }, []);
  // Start GPU work only once the introductory shot has left the screen.
  // On a replay keep the existing scene and pause its render loop instead.
  useEffect(() => {
    if (splash || engine !== "checking") return;
    const frame = requestAnimationFrame(() => setEngine(renderer(calm, setEconomy)));
    return () => cancelAnimationFrame(frame);
  }, [splash, engine, calm]);
  useEffect(() => { world.motion = calm ? 0 : 1; }, [calm]);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => { document.body.style.cursor = ""; };
  }, [hover]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 5000);
    return () => clearTimeout(t);
  }, [note]);
  useEffect(() => {
    const sections = CHAPTERS.map(c => ({ id: c.id, section: document.getElementById(c.id) }));
    let frame = 0;
    const locate = () => {
      frame = 0;
      let active: Chapter = "top";
      for (const { id, section } of sections) if (section && section.getBoundingClientRect().top <= innerHeight * 0.48) active = id;
      setChapter(active);
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(locate); };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", scroll); };
  }, []);

  const fail = useCallback(() => {
    setEngine("unavailable"); setReady(false); setHover(null);
    saveSetting("book-storage.renderer", "illustrated");
    setNote("Switched to the illustrated view. Your library is still available.");
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const setFilter = useCallback((f: Filter) => { setFilterState(f); world.libraryMood = f === "night" || f === "day" ? f : "dusk"; }, []);
  const toggleEngine = () => {
    const next = engine === "webgl" ? "illustrated" : "webgl";
    setHover(null); setReady(false);
    world.intro = 1; world.ready = false; world.time = 0; world.velocity = 0; world.viewing = 0;
    if (next === "webgl" && calm) { setCalm(false); saveSetting("calm", "0"); }
    setEngine(next); saveSetting("book-storage.renderer", next);
  };
  const makeZip = useCallback(async (list: Book[], name: string) => {
    if (location.protocol === "file:" && !window.bookStorageMedia) {
      setNote("For bulk downloads, use the ready-to-publish edition or serve this project over HTTP.");
      return;
    }
    setZip("Packing 0%");
    try {
      await downloadZip(list, name, (d, t) => setZip(`Packing ${Math.round((d / t) * 100)}%`));
      setNote(`ZIP ready · ${list.length} ${list.length === 1 ? "cover" : "covers"}`);
    } catch { setNote("The ZIP could not be completed. Check the image files and try again."); }
    finally { setZip(null); }
  }, []);
  const open = useCallback((book: Book, list: Book[]) => {
    returnFocus.current = document.activeElement as HTMLElement;
    setHover(null); setCoverOpen(false);
    setViewing({ book, list: list.some(item => item.id === book.id) ? list : [book] });
  }, []);
  const pick = useCallback((b: Book) => open(b, chapter === "top" ? books : books.filter(x => x.batch === b.batch)), [open, books, chapter]);
  const close = useCallback(() => {
    setViewing(null); setCoverOpen(false);
    setTimeout(() => returnFocus.current?.focus?.({ preventScroll: true }), 470);
  }, []);
  const step = useCallback((d: number) => {
    setCoverOpen(false);
    setViewing((v) => {
      if (!v || !v.list.length) return v;
      const i = v.list.findIndex((b) => b.id === v.book.id);
      return { ...v, book: v.list[(i + d + v.list.length) % v.list.length] };
    });
  }, []);
  const go = (id: Chapter, batch: Filter = "all") => {
    if (id === "library") { setFilter(batch); setShelfKey(k => k + 1); }
    document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };
  const night = books.filter((b) => b.batch === "night"), day = books.filter((b) => b.batch === "day");
  const batchPanel = (id: "night" | "day", list: Book[], title: string, body: string) => (
    <section id={id} className={`chapter ${id}`}>
      <div className="pin">
        <PopUp text={title} />
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
          <p>{body}</p>
          <div className="actions">
            <Btn onClick={() => go("library", id)}>See the {id} shelf<Icon name="down" /></Btn>
            <Btn variant="plate" disabled={!!zip} onClick={() => makeZip(list, `25-december-${id}`)}>
              <Icon name="download" />{zip ?? `Download all ${list.length}`}
            </Btn>
          </div>
        </motion.div>
      </div>
    </section>
  );
  const tabs = (dock: boolean) => CHAPTERS.map(c => (
    <Btn key={c.id} className={dock ? "dockkey" : "chapter-key"} size={dock ? "md" : "sm"}
      variant={chapter === c.id ? "primary" : "plate"} aria-current={chapter === c.id ? "location" : undefined} onClick={() => go(c.id)}>
      <Icon name={c.icon} /><span>{dock && c.id === "library" ? "Shelf" : c.label}</span>
    </Btn>
  ));
  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <div className="app" data-sky={live ? sky : illustratedSky} data-chapter={chapter} data-renderer={live ? "webgl" : "paper"}
        data-calm={calm || undefined} data-viewing={viewing ? "" : undefined}>
        <div className="world" ref={stage} inert={splash || !!viewing}>
          <IllustratedStage books={books} scene={illustratedSky} enabled={!isLibrary && !viewing && !live} pick={pick} />
          {engine === "webgl" && (
            <div className="webgl-world" aria-hidden="true">
              <SceneBoundary onFail={fail}>
                <Suspense fallback={null}>
                  <World economy={economy} paused={splash} books={books} viewing={viewing?.book ?? null} coverOpen={coverOpen} onPick={pick} onHover={setHover} onSky={setSky} onReady={onReady} onLost={fail} />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
        </div>
        <div className="page" inert={!!viewing || splash}>
          <a className="skip" href="#library">Skip to the books</a>
          <header className="bar">
            <button type="button" className="brand" onClick={() => go("top")} aria-label="Book Storage home"><BookMark />Book Storage</button>
            <nav className="nav" aria-label="Chapters">{tabs(false)}</nav>
            <div className="display-tools">
              <Btn variant="plate" size="sm" className="intro-key" aria-label="Replay opening" title="Replay the five-second opening" onClick={replayIntro}><Icon name="replay" /></Btn>
              {engine !== "unavailable" && (
                <Btn variant="plate" size="sm" className={`render-key ${engine === "webgl" && !ready ? "initializing" : ""}`} pressed={engine === "webgl"}
                  title={engine === "webgl" ? "Switch to illustrated view" : "Play the full 3D scene"} aria-label="3D view" onClick={toggleEngine}>
                  <Icon name="cube" /><span>3D</span>
                </Btn>
              )}
              <Btn variant="plate" size="sm" className="calm" pressed={calm} aria-label={calm ? "Play motion" : "Pause motion"}
                onClick={() => { const next = !calm; saveSetting("calm", next ? "1" : "0"); setCalm(next); }}>
                <Icon name={calm ? "play" : "pause"} /><span className="wide-only">{calm ? "Play motion" : "Pause motion"}</span>
              </Btn>
            </div>
          </header>
          <main>
            <section id="top" className="chapter hero">
              <div className="pin">
                <Title />
                <div className="hero-description">
                  <p>Catch a cover in flight or browse all {books.length} picture books on the day and night shelves.</p>
                  <div className="actions">
                    <Btn size="lg" className="explore-key" onClick={() => go("library")}>Browse library<Icon name="right" /></Btn>
                    {releases ? <WebsiteFiles releases={releases} count={books.length} /> : <Btn variant="plate" size="lg" className="site-download" onClick={() => pick(books[Math.floor(Math.random() * books.length)])}><Icon name="shuffle" />Surprise me</Btn>}
                  </div>
                </div>
                <button className="journey" type="button" onClick={() => go("night")}><span className="scroll-wheel" aria-hidden="true"/> Scroll to explore</button>
              </div>
            </section>
            {batchPanel("night", night, "The night shelf", `${night.length} books filed after dark on 25 December. Tonight they circle the moon.`)}
            {batchPanel("day", day, "The day shelf", `${day.length} more arrived in daylight, and every one of them has learned to fly.`)}
            <section id="library" className="library">
              <PopUp text="Your library" />
              <Shelf key={shelfKey} books={books} kept={kept} filter={filter} setFilter={setFilter} onOpen={open} onKeep={keep} onZip={makeZip} zipLabel={zip} />
              <div className="shelf-end">
                <Btn variant="plate" size="sm" onClick={() => go("top")}><Icon name="book" />Back to the cover</Btn>
                <Btn variant="plate" size="sm" onClick={replayIntro}><Icon name="replay" />Replay intro</Btn>
              </div>
            </section>
          </main>
          <nav className="dock" aria-label="Jump to a chapter"><div className="dock-inner">{tabs(true)}</div></nav>
        </div>
        <div ref={tag} className="tag" data-on={hover && !viewing && !splash ? "" : undefined} aria-hidden="true"><span>{hover?.title}</span></div>
        {splash && <Splash replay={opening === "replay"} onDone={dismissIntro} />}
        <AnimatePresence>
          {viewing && (
            <Reader key="reader" book={viewing.book} list={viewing.list} flat={!live} kept={kept.has(viewing.book.id)} coverOpen={coverOpen}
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
  const handle = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const [media, setMedia] = useState<{id: string; error: boolean} | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    const { overflow, paddingRight } = document.body.style, gap = innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden"; document.body.style.paddingRight = `${gap}px`;
    return () => { document.body.style.overflow = overflow; document.body.style.paddingRight = paddingRight; };
  }, []);
  useEffect(() => {
    const node = handle.current;
    if (!node || flat) return;
    const measure = () => {
      const r = node.getBoundingClientRect();
      world.reader.set((r.left + r.width/2)/innerWidth, (r.top + r.height/2)/innerHeight, r.width/innerWidth, r.height/innerHeight);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    measure();
    return () => resize.disconnect();
  }, [flat]);
  useEffect(() => {
    world.drag.set(0, 0);
    handle.current?.style.removeProperty("--turn-x");
    handle.current?.style.removeProperty("--turn-y");
    if (!needsFiles(book)) return;
    let mounted = true;
    prepareFiles(book).then(() => { if (mounted) setMedia({ id: book.id, error: false }); }, () => { if (mounted) setMedia({ id: book.id, error: true }); });
    return () => { mounted = false; };
  }, [book, retry]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]")], a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, onStep]);
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    world.drag.x += dx * 0.009; world.drag.y = Math.max(-1, Math.min(1, world.drag.y + dy * 0.006));
    if (flat) {
      e.currentTarget.style.setProperty("--turn-x", `${Math.max(-48, Math.min(48, world.drag.x * 52))}deg`);
      e.currentTarget.style.setProperty("--turn-y", `${world.drag.y * 24}deg`);
    }
  };
  const up = () => { if (drag.current && drag.current.moved < 6) onCover(); drag.current = null; };
  const at = list.findIndex((b) => b.id === book.id) + 1;
  const url = originalUrl(book);
  return (
    <motion.div ref={box} className={`reader ${flat ? "print-reader" : ""}`} role="dialog" aria-modal="true" aria-labelledby="reader-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <motion.div className="letterbox top" initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.7, ease }} />
      <motion.div className="letterbox bottom" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.7, ease }} />
      <div ref={handle} className="handle" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
        {flat && <PaperViewer key={book.id} book={book} open={coverOpen} src={coverUrl(book)} />}
      </div>
      <div className="reader-text">
        <AnimatePresence mode="wait">
          <motion.div key={book.id} style={{ transformOrigin: "0% 50%" }} initial={{ opacity: 0, rotateY: 55, x: 60 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, rotateY: -35, x: -30, transition: { duration: 0.16 } }} transition={{ type: "spring", stiffness: 130, damping: 18, delay: 0.1 }}>
            <h2 id="reader-title">{book.title}</h2>
            <p>{book.batch === "night" ? "Night" : "Day"} shelf · 25 December · JPEG · {book.bytes > 1e6 ? `${(book.bytes / 1e6).toFixed(1)} MB` : `${Math.round(book.bytes / 1000)} KB`}</p>
          </motion.div>
        </AnimatePresence>
        <div className="actions">
          <Btn variant="primary" onClick={onCover}>{coverOpen ? "Close the book" : "Open the book"}</Btn>
          {url ? <BtnLink variant="plate" href={url} download={book.file.replace(/^-/, "")}><Icon name="download" />Download cover</BtnLink>
            : media?.id === book.id && media.error ? <Btn variant="plate" onClick={() => { setMedia(null); setRetry(r => r+1); }}>Retry image</Btn>
              : <Btn variant="plate" disabled>Loading cover…</Btn>}
          <Btn variant="plate" pressed={kept} onClick={() => onKeep(book)}><Icon name="heart" filled={kept} />{kept ? "Kept" : "Keep"}</Btn>
        </div>
        <div className="pager">
          <Btn variant="plate" size="sm" className="round" onClick={() => onStep(-1)} aria-label="Previous book" disabled={list.length < 2}><Icon name="left" /></Btn>
          <span className="count">{at} / {list.length}</span>
          <Btn variant="plate" size="sm" className="round" onClick={() => onStep(1)} aria-label="Next book" disabled={list.length < 2}><Icon name="right" /></Btn>
        </div>
      </div>
      <Btn variant="plate" size="sm" className="round close" ref={closeBtn} onClick={onClose} aria-label="Put the book back"><Icon name="close" /></Btn>
    </motion.div>
  );
}
