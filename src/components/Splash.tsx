"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PORTRAIT_QUERY, SPLASH_DURATION, splashPhase } from "@/lib/splashTimeline";
import { openingUrl } from "@/lib/media";
import SplashScene from "./scene/SplashScene";

type Props = { replay: boolean; onDone: () => void };

function SoundIcon({ silent }: { silent: boolean }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4.5 5.8 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2.8l5.2 4.5z" />
      {silent ? <path d="m16 9 6 6m-6 0 6-6" /> : <path d="M15.2 8a6 6 0 0 1 0 8m3.3-11a10 10 0 0 1 0 14" />}
    </svg>
  );
}

const glints = Array.from({length:24}, (_,i) => ({
  left:`${(17.19*i + 5.15)%98}%`, top:`${(37.397*i + 16.3)%91}%`,
  animationDelay:`${-i*.618}s`, animationDuration:`${2.3+(i%6)*.6}s`,
  width:i%5 ? "3px" : "8px",
}));

/** One clock owns exit, shot transitions and the playback rail. The base
 * plates are renders from the same camera, not a second, approximate book. */
export default function Splash({ replay, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const sound = useRef<HTMLButtonElement>(null);
  const [silent, setSilent] = useState(true);
  const [playing, setPlaying] = useState(false);
  const start = useRef(0);

  useEffect(() => {
    const el = root.current, reel = film.current;
    if (!el || !reel) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let paused = false;
    try { paused = localStorage.getItem("calm") === "1"; } catch { /* storage is optional */ }
    if (!replay && (reduced.matches || paused || location.hash || window.scrollY > 24)) {
      onDone();
      return;
    }
    const layout = window.matchMedia(PORTRAIT_QUERY);
    const started = performance.now();
    start.current = started;
    let live = true, frame = 0, lastStage = "", waiting = 0;
    const finish = () => {
      if (!live) return;
      live = false;
      reel.pause();
      onDone();
    };
    const timer = window.setTimeout(finish, SPLASH_DURATION);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); }
      if (e.key === "Tab") {
        e.preventDefault();
        if (document.activeElement === skip.current && sound.current) sound.current.focus();
        else skip.current?.focus();
      }
    };
    const step = (now: number) => {
      if (!live) return;
      const elapsed = Math.max(0, now - started);
      if (elapsed >= SPLASH_DURATION) { finish(); return; }
      const stage = splashPhase(elapsed);
      if (stage !== lastStage) { el.dataset.phase = stage; lastStage = stage; }
      frame = requestAnimationFrame(step);
    };
    const fallback = () => {
      if (!live) return;
      el.removeAttribute("data-playing");
      setPlaying(false);
    };
    const stall = () => {
      clearTimeout(waiting);
      waiting = window.setTimeout(fallback, 230);
    };
    const show = () => {
      clearTimeout(waiting);
      if (!live) return;
      const position = (performance.now()-started)/1000;
      // A slow first byte or a device rotation must not restart the sequence.
      const end = SPLASH_DURATION / 1000;
      if (position >= end - .35) return;
      // Preserve the authored frame cadence and original audio pitch. The
      // final dissolve covers a small startup delay; a larger delay gets a
      // single seek instead of speeding up the animation or replaying it.
      if (Math.abs(position - reel.currentTime) > .25) {
        if (!reel.seekable.length) return;
        reel.currentTime = position;
        return;
      }
      el.dataset.playing = "true";
      setPlaying(true);
    };
    const load = () => {
      const src = openingUrl(layout.matches);
      if (!src || !reel.canPlayType("video/mp4")) return;
      // A resize across the portrait breakpoint should never show the
      // previous camera stretched to the new aspect ratio while buffering.
      el.removeAttribute("data-playing");
      reel.src = src;
      reel.play().catch((e: DOMException) => { if (e.name !== "AbortError") fallback(); });
    };
    const motionChanged = () => { if(reduced.matches) finish(); };
    const resume = () => {
      if (!document.hidden && performance.now() - started >= SPLASH_DURATION) finish();
    };
    reel.muted = true;
    const synced = () => {
      if (live && !reel.paused && reel.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        clearTimeout(waiting);
        el.dataset.playing = "true";
        setPlaying(true);
      }
    };
    reel.addEventListener("playing", show);
    reel.addEventListener("seeked", synced);
    reel.addEventListener("error", fallback);
    reel.addEventListener("waiting", stall);
    layout.addEventListener("change", load);
    reduced.addEventListener("change", motionChanged);
    window.addEventListener("keydown", key, true);
    document.addEventListener("visibilitychange", resume);
    el.focus({ preventScroll: true });
    el.dataset.running = "true";
    frame = requestAnimationFrame(step);
    load();
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(waiting);
      layout.removeEventListener("change", load);
      reduced.removeEventListener("change", motionChanged);
      window.removeEventListener("keydown", key, true);
      document.removeEventListener("visibilitychange", resume);
      reel.removeEventListener("playing", show);
      reel.removeEventListener("seeked", synced);
      reel.removeEventListener("error", fallback);
      reel.removeEventListener("waiting", stall);
      reel.pause();
      reel.removeAttribute("src");
      reel.load();
    };
  }, [onDone, replay]);

  function toggleSound() {
    const movie = film.current;
    if (!movie) return;
    movie.muted = !movie.muted;
    setSilent(movie.muted);
    if (movie.paused && performance.now()-start.current < SPLASH_DURATION) {
      movie.play().catch(() => { movie.muted = true; setSilent(true); });
    }
  }

  return (
    <div ref={root} className="splash cinematic" data-auto={!replay} data-phase="arrival" role="dialog" aria-modal="true"
      tabIndex={-1} aria-label="Book Storage opening" style={{"--duration":`${SPLASH_DURATION}ms`} as CSSProperties}>
      <div className="film-screen" aria-hidden="true">
        <div className="film-cut">
          <div className="film-still still-arrival" />
          <div className="film-still still-turn" />
          <div className="film-still still-reveal" />
          <video ref={film} className="film-video" muted={silent} playsInline preload="auto" disablePictureInPicture disableRemotePlayback tabIndex={-1} />
        </div>
        <div className="film-glints">{glints.map((style,i)=><i key={i} style={style} />)}</div>
      </div>
      <SplashScene />
      <div className="film-controls">
        {playing && <button ref={sound} type="button" className="film-key film-sound" onClick={toggleSound}
          aria-label={silent ? "Play intro sound" : "Mute intro sound"} title={silent ? "Play intro sound" : "Mute intro sound"}>
          <SoundIcon silent={silent} />
        </button>}
        <div className="film-rail" aria-hidden="true">
          <i className="rail-tip" />
          <span className="film-track"><span className="film-fill"/><span className="film-cursor"><span className="film-star" /></span></span>
          <i className="rail-tip" />
        </div>
        <button ref={skip} type="button" className="film-key splash-skip" onClick={onDone}>
          Skip intro
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="m4 5 6 6-6 6m8-12 6 6-6 6"/></svg>
        </button>
      </div>
      <div className="film-dissolve" aria-hidden="true" />
      <span className="sr-only">A gilded storybook opens into a miniature castle. The library opens in five seconds. Press Escape to skip.</span>
    </div>
  );
}
