"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Book, Sky } from "@/lib/types";
import { damp, debugHooks, light, mixPalette, readScroll, smooth, U, world } from "@/lib/world";
import { Books } from "./Books";
import { Celestial, Flecks, HangingStars, LoosePages, PaperRings, SkyDome } from "./Paper";
import { bookReady, GiantBook } from "./GiantBook";
import { Viewer } from "./Viewer";

// camera position and target for dusk, night, day, library; on wide screens the target slides aside to leave room for the text
const SHOTS = [
  { pos: [0, 6.2, 17.6], look: [0, 5.5, 0], side: -4.1, lift: -8.5 },
  { pos: [0, 8.2, 11.5], look: [0, 9, -5], side: -4.2, lift: -2.6 },
  { pos: [0, 3.2, 12.5], look: [0, 8.3, -5], side: 0, lift: -1.2 },
  { pos: [0, 13, 13], look: [0, 28, -4], side: 0, lift: 0 },
];

function Director({ viewingBook, onSky }: { viewingBook: Book | null; onSky: (s: Sky) => void }) {
  const key = useRef<THREE.DirectionalLight>(null), hemi = useRef<THREE.HemisphereLight>(null), last = useRef<Sky>("dusk");
  const v = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), eye: new THREE.Vector3(), aim: new THREE.Vector3(0, 3, 0), start: true }), []);
  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.05), cam = camera as THREE.PerspectiveCamera;
    world.time += dt * world.motion; U.uTime.value = world.time;
    const target = readScroll(), before = world.p;
    world.p = v.start ? target : damp(world.p, target, world.motion ? 4.2 : 12, dt);
    world.velocity = damp(world.velocity, world.motion * THREE.MathUtils.clamp((world.p - before) / Math.max(dt, 0.001), -1.6, 1.6), 5, dt);
    if (world.ready) world.intro = world.motion && target < 0.5 ? Math.min(1, world.intro + dt / 5) : 1;
    const dbg = debugHooks();
    if (dbg?.intro !== undefined) world.intro = dbg.intro;

    // sky
    const p = world.p, mood = world.mood, lib = smooth(2.25, 2.9, p);
    const sky: Sky = viewingBook && p > 2.5 ? viewingBook.batch : p > 2.55 ? world.libraryMood : p > 1.5 ? "day" : p > 0.5 ? "night" : "dusk";
    const want = p <= 2.25
      ? [1 - smooth(0.2, 0.8, p), smooth(0.2, 0.8, p) * (1 - smooth(1.25, 1.8, p)), smooth(1.25, 1.8, p)]
      : (["dusk", "night", "day"] as Sky[]).map((s) => (s === "day" ? 1 - lib : 0) + (s === sky ? lib : 0));
    const k = v.start ? 1 : 1 - Math.exp(-3.5 * dt);
    mood.x += (want[0] - mood.x) * k; mood.y += (want[1] - mood.y) * k; mood.z += (want[2] - mood.z) * k;
    mixPalette();
    U.uHero.value = (1 - smooth(0.05, 0.6, p)) * smooth(0.45, 0.8, world.intro);
    if (sky !== last.current) { last.current = sky; onSky(sky); }
    if (key.current && hemi.current) {
      key.current.color.copy(U.uLight.value); key.current.intensity = light.power;
      hemi.current.color.copy(U.uLight.value); hemi.current.groundColor.copy(U.uHorizon.value); hemi.current.intensity = light.fill;
    }

    // camera
    const i = Math.min(2, Math.floor(p)), f = smooth(0, 1, p - i), A = SHOTS[i], B = SHOTS[i + 1], asp = size.width / size.height;
    const wide = smooth(0.9, 1.5, asp), back = 1 + (1 - smooth(0.45, 1.35, asp)) * 0.42;
    v.pos.fromArray(A.pos).lerp(v.a.fromArray(B.pos), f); v.look.fromArray(A.look).lerp(v.a.fromArray(B.look), f);
    v.pos.z *= back;
    v.look.x += THREE.MathUtils.lerp(A.side, B.side, f) * wide; v.pos.x += THREE.MathUtils.lerp(A.side, B.side, f) * wide * 0.35;
    v.look.y += THREE.MathUtils.lerp(A.lift, B.lift, f) * (1 - wide);
    const swing = Math.sin((p - i) * Math.PI) * 3.4; // arc between shots
    v.pos.x += swing + Math.sin(world.time * 0.11) * 0.7 + world.pointer.x * 0.9 * world.motion;
    v.pos.y += Math.sin(world.time * 0.17) * 0.25 + world.pointer.y * 0.5 * world.motion;
    if (world.intro < 1) {
      const e = 1 - Math.pow(1 - smooth(0, 1, world.intro), 1.6);
      v.pos.lerpVectors(v.a.set(1.5, 9.5, 5.4), v.pos, e); v.look.lerpVectors(v.a.set(0, 0, 0.2), v.look, smooth(0.15, 0.85, world.intro));
    }
    const c = v.start ? 1 : 1 - Math.exp(-(world.intro < 1 ? 9 : 4.5) * dt);
    v.eye.lerp(v.pos, c); v.aim.lerp(v.look, c);
    cam.position.copy(v.eye); cam.up.set(world.velocity * 0.05, 1, 0); cam.lookAt(v.aim);
    if (dbg?.cam) { cam.position.fromArray(dbg.cam); cam.lookAt(dbg.cam[3], dbg.cam[4], dbg.cam[5]); }
    cam.fov = 45 + Math.abs(world.velocity) * 5; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    v.start = false;
  }, -1);
  return (<><hemisphereLight ref={hemi} /><directionalLight ref={key} position={[5, 9, 12]} /></>);
}

/** Drop resolution, then effects, if the machine cannot keep up. */
function Governor({ onLow }: { onLow: () => void }) {
  const setDpr = useThree((s) => s.setDpr);
  const m = useRef({ t: 0, n: 0, step: 0 });
  useFrame((_, dt) => {
    const s = m.current;
    if (world.intro < 1 || dt > 0.5) return;
    s.t += dt; s.n++;
    if (s.t < 2.5) return;
    const fps = s.n / s.t; s.t = s.n = 0;
    if (fps < 42 && s.step < 3) { s.step++; if (s.step === 2) onLow(); else setDpr(s.step === 1 ? 1 : 0.75); }
  });
  return null;
}

export default function World(props: {
  books: Book[]; viewing: Book | null; coverOpen: boolean;
  onPick: (b: Book) => void; onHover: (b: Book | null) => void; onSky: (s: Sky) => void; onReady: () => void; onLost: () => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [fx, setFx] = useState(true);
  const { onReady, onLost } = props;
  useEffect(() => {
    let live = true;
    // wait for the cover atlas and the giant book's art; never hold the curtain longer than 9 seconds
    const atlas = new Promise<THREE.Texture | null>((resolve) => new THREE.TextureLoader().load("/library/atlas.webp", resolve, undefined, () => resolve(null)));
    const art = Promise.race([bookReady, new Promise((r) => setTimeout(r, 9000))]);
    Promise.all([atlas, art]).then(([t]) => {
      if (!live) return;
      if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
      setTexture(t); world.ready = true; onReady();
    });
    return () => { live = false; };
  }, [onReady]);
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ fov: 45, near: 0.1, far: 220, position: [1.5, 9.5, 5.4] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      eventSource={document.body} eventPrefix="client"
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}>
      <Director viewingBook={props.viewing} onSky={props.onSky} />
      <SkyDome /><PaperRings /><Celestial /><HangingStars /><Flecks /><GiantBook /><LoosePages />
      <Books books={props.books} texture={texture} onPick={props.onPick} onHover={props.onHover} />
      <Viewer book={props.viewing} books={props.books} open={props.coverOpen} />
      <Governor onLow={() => setFx(false)} />
      {fx && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={0.98} luminanceSmoothing={0.12} intensity={0.7} radius={0.72} />
          <Vignette offset={0.32} darkness={0.32} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
