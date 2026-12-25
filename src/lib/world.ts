import * as THREE from "three";
import type { Sky } from "./types";

export const ATLAS = { cols: 10, rows: 9 };
export const BOOK = { w: 0.8056, h: 1, t: 0.12 };

/** Per-frame state shared between the DOM and the scene. Mutated outside React on purpose. */
export const world = {
  p: 0, // chapter position: 0 dusk, 1 night, 2 day, 3 library
  velocity: 0,
  pointer: new THREE.Vector2(),
  motion: 1, // 0 when calm
  time: 0,
  ready: false,
  intro: 1, // the splash now leads directly to the open book
  libraryMood: "dusk" as Sky,
  mood: new THREE.Vector3(1, 0, 0), // dusk, night, day
  viewing: 0,
  drag: new THREE.Vector2(),
  reader: new THREE.Vector4(.285, .5, .57, 1), // centre and usable area of the reader, in viewport fractions
  /** last world matrices of the flying books, so the viewer can lift one out of the air */
  flying: [] as THREE.Matrix4[],
};

const c = (h: string) => new THREE.Color(h);
type Palette = Record<"top" | "horizon" | "near" | "far" | "cloud" | "light" | "fleck", THREE.Color> & { power: number; fill: number };
const PALETTES: Palette[] = [
  { top: c("#092749"), horizon: c("#f78b63"), near: c("#0b2237"), far: c("#80485b"), cloud: c("#f7b58e"), light: c("#ffd0a3"), fleck: c("#ffd9a0"), power: 2.2, fill: 1.5 },
  { top: c("#081338"), horizon: c("#2f5fa8"), near: c("#0a1c44"), far: c("#3f6db0"), cloud: c("#29508f"), light: c("#cfe0ff"), fleck: c("#ffffff"), power: 1.9, fill: 1.35 },
  { top: c("#3aa5dc"), horizon: c("#dff4f0"), near: c("#3d9a5c"), far: c("#a9d9a0"), cloud: c("#ffffff"), light: c("#fff6dd"), fleck: c("#ff7a4d"), power: 2.1, fill: 1.7 },
];

/** Uniform objects shared by reference across every paper material. */
export const U = {
  uTime: { value: 0 },
  uTop: { value: c("#0f3f66") },
  uHorizon: { value: c("#ff9a6b") },
  uNear: { value: c("#0c3a45") },
  uFar: { value: c("#d9705f") },
  uCloud: { value: c("#f7b58e") },
  uLight: { value: c("#ffd0a3") },
  uFleck: { value: c("#ffd9a0") },
  uMood: { value: world.mood },
  uSun: { value: new THREE.Vector3(0, 4, -27) },
  uHero: { value: 0 },
};
export const light = { power: 2, fill: 1 };

const KEYS = [["uTop", "top"], ["uHorizon", "horizon"], ["uNear", "near"], ["uFar", "far"], ["uCloud", "cloud"], ["uLight", "light"], ["uFleck", "fleck"]] as const;
export function mixPalette() {
  const w = world.mood.toArray();
  for (const [u, k] of KEYS) {
    const out = U[u].value;
    out.setRGB(0, 0, 0);
    PALETTES.forEach((p, i) => {
      out.r += p[k].r * w[i];
      out.g += p[k].g * w[i];
      out.b += p[k].b * w[i];
    });
  }
  light.power = PALETTES.reduce((s, p, i) => s + p.power * w[i], 0);
  light.fill = PALETTES.reduce((s, p, i) => s + p.fill * w[i], 0);
}

export const damp = THREE.MathUtils.damp;

/** Test hooks: set window.__bs = { intro, flip, cam: [x, y, z, lookX, lookY, lookZ] } to freeze a moment. */
export function debugHooks() {
  return (globalThis as { __bs?: { intro?: number; flip?: number; cam?: number[] } }).__bs;
}
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Chapters hold still while their text is pinned and fly between those holds. */
export function readScroll() {
  const vh = window.innerHeight;
  const top = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY;
  const y = window.scrollY;
  const [n, d, l] = [top("night"), top("day"), top("library")];
  return smooth(vh * 0.1, n, y) + smooth(n + vh * 0.75, d, y) + smooth(d + vh * 0.75, l - vh * 0.1, y);
}
