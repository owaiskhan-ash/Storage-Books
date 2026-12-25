"use client";
import { memo, type CSSProperties } from "react";
import type { Book, Sky } from "@/lib/types";
import { thumbUrl } from "@/lib/media";

export function BookMark() {
  return (
    <svg className="wordmark-icon" viewBox="0 0 50 44" fill="none" aria-hidden="true">
      <path d="M24 20C18 15 11 13 5 14v21c7-.7 13 1.4 19 5.6zm2 0c6-5 13-7 19-6v21c-7-.7-13 1.4-19 5.6z" fill="currentColor" />
      <path d="M2 19.5v19c7-.4 13 1 18 3.6M48 19.5v19c-7-.4-13 1-18 3.6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/>
      <path d="m25 0 2.1 6.8L34 9l-6.9 2.2L25 18l-2.1-6.8L16 9l6.9-2.2ZM13 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1zm24 0 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor"/>
    </svg>
  );
}

// Insets measured on 200 x 248 previews. Only the floating objects crop out the
// photographed surroundings. Both reader and downloads use the complete images.
export const CROPS: Record<string, number[]> = {
  "night-bedtime-prayers": [17, 39, 166, 172],
  "night-arara-macaw": [21, 47, 159, 161],
  "night-unicorns-friends-abc": [34, 23, 134, 193],
  "night-kitticorn": [17, 42, 165, 166],
  "night-tiny-whale": [19, 48, 162, 165],
  "night-hyde-and-squeak": [33, 32, 144, 182],
  "night-night-before-christmas": [26, 33, 159, 185],
  "night-goodnight-tiptoe": [30, 28, 140, 189],
  "night-snow-queen": [23, 31, 159, 190],
  "night-puppy-love": [20, 52, 156, 144],
  "day-aliens-love-underpants": [29, 38, 144, 182],
  "day-are-you-there-little-bat": [22, 47, 148, 162],
  "day-bedtime-for-little-digger": [17, 39, 160, 166],
  "day-if-animals-kissed-good-night": [28, 60, 144, 140],
  "day-roar-roar-baby": [25, 42, 146, 164],
};

// book index, centre x/y, width, roll, yaw, pitch
const arrangements: Record<Sky, number[][]> = {
  dusk: [
    [1, 55.2, 33, 9.4, -16, 24, -6],
    [15, 61.8, 52, 6.4, 12, -19, -3],
    [39, 88.4, 32, 8.1, 14, -26, 8],
    [38, 83, 51.8, 6.7, -12, 23, -7],
    [2, 71, 30, 12, 7, -18, 4],
  ],
  night: [
    [24, 55.5, 37.7, 9.3, -17, 23, 2],
    [13, 67.5, 21.6, 6.2, 10, -20, -6],
    [9, 91, 43, 7.4, 16, -21, 7],
    [28, 81, 64, 8.5, 15, -24, 3],
    [35, 63, 62, 10, -7, 22, 6],
  ],
  day: [
    [64, 53.6, 42, 8.7, 14, -24, 10],
    [47, 63.5, 23, 7.3, -12, 17, -8],
    [45, 90, 34, 8, 13, -26, 7],
    [75, 85, 60, 6.7, -14, 18, -5],
    [52, 67.3, 58, 11.7, -8, 23, 8],
  ],
};

const stars = Array.from({ length: 68 }, (_, i) => ({
  left: `${(i * 137.51 + 4.4) % 99}%`, top: `${(i * i * 17.23 + 21) % 96}%`,
  width: `${i % 10 ? 1.5 + (i % 3) / 1.8 : 8 + i % 7}px`,
  animationDelay: `${-i * 1.32}s`, animationDuration: `${3 + i % 6}s`,
}));

export const IllustratedStage = memo(function IllustratedStage({ books, scene, enabled, pick }: {
  books: Book[]; scene: Sky; enabled: boolean; pick: (b: Book) => void;
}) {
  return (
    <div className="illustrated" data-scene={scene} aria-hidden={!enabled} inert={!enabled}>
      <div className="painted-frame">
        <div aria-hidden="true" className="backdrop-ink" />
        <div aria-hidden="true" className="fireflies">
          {stars.map((style, i) => <i key={i} className={i % 10 === 0 ? "glint" : ""} style={style} />)}
        </div>
        {enabled && <div className="floating-shelf" key={scene}>
          {arrangements[scene].map(([index, x, y, width, roll, yaw, pitch], i) => {
            const b = books[index];
            if (!b) return null;
            const [left, top, w, h] = CROPS[b.id] ?? [0, 0, 200, 248];
            return (
              <div className="flying-pivot" key={b.id} style={{
                "--book-width": `${width}%`, "--time": `${5 + i * 0.85}s`,
                "--roll": `${roll}deg`, "--yaw": `${yaw}deg`, "--pitch": `${pitch}deg`, "--cover-cloth": b.color,
                "--distance": `${0.35 + width / 14}`, "--wait": `${-0.81 * i}s`,
                left: `${x}%`, top: `${y}%`, aspectRatio: String(w / h),
              } as CSSProperties}>
                <button className="floating-book" aria-label={`Catch ${b.title}`} onClick={() => pick(b)} type="button">
                  <span className="flying-object"><span className="book-shell">
                  <span className="paper-side" /><span className="paper-under" /><span className="paper-spine" />
                  <span className="floating-face">
                    {/* The CSS window above the thumbnail follows the actual printed book. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" fetchPriority="high" src={thumbUrl(b)} draggable="false" style={{
                      width: `${20000 / w}%`, height: `${24800 / h}%`, left: `${-left * 100 / w}%`, top: `${-top * 100 / h}%`,
                    }} />
                  </span>
                  </span></span>
                </button>
              </div>
            );
          })}
        </div>}
      </div>
    </div>
  );
});

/** CSS 3D edition for the reader while the GPU is starting, or when WebGL is unavailable. */
export function PaperViewer({ book, src, open }: { book: Book; src: string; open: boolean }) {
  return (
    <div className="print-stage" data-open={open} style={{ "--cloth": book.color } as CSSProperties}>
      <div className="print-book">
        <span className="print-page"><span className="ornament">✦</span>{book.title}<span className="ornament">✦</span></span>
        <div className="print-leaf">
          <div className="print-front">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} draggable="false" alt={`Cover of ${book.title}`} />
          </div>
          <div className="print-inside"><span><BookMark />Book Storage<small>{book.batch} shelf</small></span></div>
        </div>
      </div>
    </div>
  );
}
