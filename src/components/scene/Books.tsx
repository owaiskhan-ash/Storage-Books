"use client";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ATLAS, damp, hash, smooth, world } from "@/lib/world";
import type { Book } from "@/lib/types";
import { createBookGeometry, createBookMaterial } from "./bookMaterial";
import { MOON } from "./Paper";

type Pose = { pos: THREE.Vector3; quat: THREE.Quaternion; scale: number; open: number };
const pose = (): Pose => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scale: 0, open: 0 });
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Euler();
const basis = (q: THREE.Quaternion) => q.setFromRotationMatrix(M.makeBasis(X, Y, Z));

/** Dusk: a rising spiral out of the giant book. */
function spiral(o: Pose, i: number, n: number, t: number) {
  // the spiral starts above the reach of the turning page, so a book never passes through paper
  const k = (i / n + t * 0.009) % 1, a = k * Math.PI * 9 + t * 0.13, r = 2.3 + Math.pow(k, 1.15) * 4.6;
  o.pos.set(Math.cos(a) * r, 5.1 + k * 11 + Math.sin(t + i) * 0.08, Math.sin(a) * r);
  E.set(-0.12 + Math.sin(t * 0.8 + i * 2) * 0.1, Math.PI / 2 - a + 0.25, Math.sin(t * 0.6 + i) * 0.12);
  o.quat.setFromEuler(E);
  o.scale = (0.95 + k * 0.75) * smooth(0, 0.07, k) * smooth(1, 0.9, k);
  o.open = 0.1 + 0.1 * Math.sin(t * 1.4 + i * 1.7);
}

/** Night: rings in orbit round the paper moon. */
function orbit(o: Pose, night: boolean, j: number, n: number, t: number) {
  if (!night) { o.pos.set(0, 0.7, 0); o.scale = 0; o.open = 0; return; }
  const outer = j % 5 > 1, count = outer ? n * 0.6 : n * 0.4;
  const slot = outer ? Math.floor(j / 5) * 3 + (j % 5) - 2 : Math.floor(j / 5) * 2 + (j % 5);
  const a = (slot / count) * Math.PI * 2 + t * (outer ? 0.09 : -0.13), r = outer ? 6.3 : 4.1, tilt = outer ? 0.42 : -0.5;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  o.pos.set(MOON.x + x, MOON.y + z * Math.sin(tilt) * -0.9 + x * (outer ? 0.16 : -0.22) + Math.sin(t + j) * 0.07, MOON.z + z * Math.cos(tilt));
  E.set(0.05, Math.sin(a * 1 + 1.57) * 0.12 + Math.cos(a) * 0.55 + Math.sin(t * 0.5 + j) * 0.1, Math.sin(t * 0.7 + j) * 0.08);
  o.quat.setFromEuler(E);
  o.scale = outer ? 1.18 : 0.98;
  o.open = 0.05;
}

/** Day: the books become birds. Spines down, covers beating like wings. */
function flock(o: Pose, night: boolean, j: number, n: number, t: number) {
  if (night) { o.pos.set(MOON.x + (hash(j) - 0.5) * 8, 24, -14); o.scale = 0; o.open = 0; return; }
  const k = (j / n + t * 0.016) % 1, row = (hash(j + 5) - 0.5), x = (k - 0.5) * 34, w = x * 0.24 + t * 0.12;
  o.pos.set(x, 10.4 + Math.sin(w) * 1.4 + row * 5.4 + Math.sin(t * 1.3 + j) * 0.18, -5 + hash(j + 31) * 7 - 3 * Math.cos(w));
  Y.set(1, Math.cos(w) * 0.38, Math.sin(w) * 0.18).normalize();
  X.set(Math.sin(t * 0.6 + j) * 0.16, 0.62, -1).normalize();
  Z.crossVectors(X, Y).normalize(); X.crossVectors(Y, Z);
  basis(o.quat);
  o.scale = (1.15 + hash(j + 3) * 0.35) * smooth(0, 0.05, k) * smooth(1, 0.95, k);
  o.open = 1.12 + 0.42 * Math.sin(t * (4.6 + hash(j) * 1.6) + j * 2.1) * (0.55 + 0.45 * Math.sin(t * 0.8 + j));
}

/** Library: they swoop up past the lens and land in the page as the shelf below. */
function land(o: Pose, i: number, n: number, t: number) {
  const c = i % 10, r = Math.floor(i / 10);
  o.pos.set((c - 4.5) * 1.35, 17.5 - r * 1.1 + Math.sin(t + i) * 0.05, 1.5 + r * 0.25);
  o.quat.setFromEuler(E.set(0.35, 0, 0));
  o.scale = 0; o.open = 0;
}

export function Books({ books, texture, onPick, onHover }: {
  books: Book[]; texture: THREE.Texture | null; onPick: (b: Book) => void; onHover: (b: Book | null) => void;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const hovered = useRef(-1);
  const n = books.length;
  const slots = useMemo(() => {
    const seen = { night: 0, day: 0 };
    return books.map((b) => seen[b.batch]++);
  }, [books]);
  const totals = useMemo(() => ({ night: books.filter((b) => b.batch === "night").length, day: books.filter((b) => b.batch === "day").length }), [books]);
  const { geo, mat, uniforms, open, lift } = useMemo(() => {
    const geo = createBookGeometry();
    const tile = new Float32Array(n * 4), cloth = new Float32Array(n * 3), c = new THREE.Color();
    books.forEach((b, i) => {
      const u = 1 / ATLAS.cols, v = 1 / ATLAS.rows, row = Math.floor(i / ATLAS.cols);
      tile.set([(i % ATLAS.cols) * u + u * 0.006, 1 - (row + 1) * v + v * 0.006, u * 0.988, v * 0.988], i * 4);
      c.set(b.color).toArray(cloth, i * 3);
    });
    const open = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage);
    const lift = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aTile", new THREE.InstancedBufferAttribute(tile, 4));
    geo.setAttribute("aCloth", new THREE.InstancedBufferAttribute(cloth, 3));
    geo.setAttribute("aOpen", open);
    geo.setAttribute("aLift", lift);
    return { geo, open, lift, ...createBookMaterial(null) };
  }, [books, n]);
  useEffect(() => { uniforms.uArt.value = texture; uniforms.uHasArt.value = texture ? 1 : 0; }, [texture, uniforms]);
  useEffect(() => {
    world.flying = books.map(() => new THREE.Matrix4().makeScale(0, 0, 0));
    if (ref.current) ref.current.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  }, [books]);

  const tmp = useMemo(() => ({ a: pose(), b: pose(), m: new THREE.Matrix4(), s: new THREE.Vector3(), q: new THREE.Quaternion(), birth: new THREE.Vector3(0, 0.6, 0) }), []);
  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh || !world.flying.length) return;
    const { a, b, m, s, q, birth } = tmp, t = world.time, p = Math.min(2.9999, world.p), seg = Math.floor(p), f = p - seg;
    const form = (o: Pose, k: number, i: number) => {
      const night = books[i].batch === "night", total = totals[books[i].batch];
      if (k === 0) spiral(o, i, n, t); else if (k === 1) orbit(o, night, slots[i], total, t);
      else if (k === 2) flock(o, night, slots[i], total, t); else land(o, i, n, t);
    };
    for (let i = 0; i < n; i++) {
      form(a, seg, i);
      const e = smooth(hash(i + 13) * 0.4, 0.6 + hash(i + 13) * 0.4, f);
      if (e > 0) {
        form(b, seg + 1, i);
        a.pos.lerp(b.pos, e);
        // swing wide on the way, so a change of chapter reads as flight and not as a fade
        const arc = Math.sin(e * Math.PI), ang = hash(i) * 6.28 + e * 3.6;
        a.pos.x += Math.cos(ang) * arc * 2.4; a.pos.y += arc * (0.8 + hash(i + 2) * 1.4); a.pos.z += Math.sin(ang) * arc * 2.4;
        a.quat.slerp(b.quat, e).multiply(q.setFromEuler(E.set(0, arc * 1.8 * (hash(i + 8) - 0.5), arc * 1.2 * (hash(i + 4) - 0.5))));
        a.scale = Math.max(THREE.MathUtils.lerp(a.scale, b.scale, e), arc * 0.75 * Math.max(a.scale, b.scale));
        a.open = THREE.MathUtils.lerp(a.open, b.open, e) + arc * 0.5;
      }
      if (world.intro < 1) {
        const w = smooth(0.42 + (i / n) * 0.28, 0.7 + (i / n) * 0.3, world.intro);
        a.pos.lerpVectors(birth, a.pos, w); a.scale *= w; a.open += (1 - w) * 1.2;
        a.quat.multiply(q.setFromEuler(E.set((1 - w) * 5, (1 - w) * 7, 0)));
      }
      const h = damp(lift.getX(i), hovered.current === i ? 1 : 0, 9, dt);
      lift.setX(i, h);
      a.quat.multiply(q.setFromEuler(E.set(world.velocity * 0.5 * (hash(i + 6) - 0.5), h * -0.2, world.velocity * 0.4)));
      const size = Math.max(0.0001, a.scale * (1 + h * 0.28));
      m.compose(a.pos, a.quat, s.setScalar(size));
      mesh.setMatrixAt(i, m); world.flying[i].copy(m);
      open.setXY(i, a.open + h * 0.35, a.open);
    }
    mesh.instanceMatrix.needsUpdate = open.needsUpdate = lift.needsUpdate = true;
  });

  const hover = (i: number) => {
    if (hovered.current === i) return;
    hovered.current = i; onHover(i < 0 ? null : books[i]);
  };
  // the canvas listens on <body>, so ignore events that belong to buttons and links
  const active = (e: ThreeEvent<PointerEvent> | ThreeEvent<MouseEvent>) =>
    world.p < 2.7 && world.viewing < 0.1 && !(e.nativeEvent.target as Element | null)?.closest?.("a,button,input,[role=dialog]");
  return (
    <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (e.pointerType === "mouse") hover(active(e) ? e.instanceId ?? -1 : -1); }}
      onPointerOut={() => hover(-1)}
      onClick={(e: ThreeEvent<MouseEvent>) => { if (e.delta > 6 || !active(e) || e.instanceId === undefined) return; e.stopPropagation(); hover(-1); onPick(books[e.instanceId]); }}
    />
  );
}
