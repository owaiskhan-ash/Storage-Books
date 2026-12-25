"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { debugHooks, hash, smooth, U, world } from "@/lib/world";
import { atlasUrl } from "@/lib/media";
import { drawCloth, drawCover, drawEndpaper, drawPage, loadImage } from "./bookArt";

/*
 * Book coordinates: the spine runs along z at x = 0, right-hand pages at +x, the tail (+z) faces the camera.
 * Each half is a page block resting on a board; the left half swings round the hinge axis to close.
 */
const W = 3.7; // page width
const D = 5; // page height (along z)
const T = 0.34; // thickness of one half of the page block
const BT = 0.09; // board thickness
const SQ = 0.14; // how far the boards overhang the pages
const G = 0.07; // gap between board and spine
const YB = BT + 0.004; // page block sits just above the endpaper
const YA = YB + T; // hinge axis height: closed, the left half lands exactly on the right
const DH = D / 2 + SQ;
const WB = W + SQ - G;
const EPS = 0.007; // the turning page always floats this far above the block

/** Page bow: low in the gutter, swelling quickly, easing off to the fore-edge. */
const prof = (u: number) => 0.12 + (1 - Math.exp(-u * 11)) * (1.2 - 0.42 * u);
const topY = (u: number, o: number) => YB + T * (1 + (prof(u) - 1) * o);
const H0 = topY(0, 1);
const CYCLE = 4.8, FLIP = 2.7;

// Project the board corners, including the raised cover, so that the intro
// always fits the area left free by the title and the mobile dock. This only
// adjusts the lens, not the hinge, the page shapes or the rest of the flight.
const corner = new THREE.Vector3();
export function frameOpening(cam: THREE.PerspectiveCamera, w: number, h: number, vertical: boolean) {
  const amount = (1 - smooth(0.03, 0.6, world.p)) * (1 - smooth(0, 0.72, world.viewing));
  if (amount <= 0) return;
  const rot = -Math.PI * (1 - smooth(0.05, 0.42, world.intro));
  const cos = Math.cos(rot), sin = Math.sin(rot), edge = W + SQ;
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  function sample(x: number, y: number, z: number) {
    corner.set(x, y, z).project(cam);
    const px = (1 + corner.x) * 0.5, py = (1 - corner.y) * 0.5;
    left = Math.min(left, px); top = Math.min(top, py);
    right = Math.max(right, px); bottom = Math.max(bottom, py);
  }
  for (const z of [-DH, DH]) {
    for (const y of [-YA, 0]) {
      sample(edge, YA + y, z);
      sample(-edge * cos - y * sin, YA - edge * sin + y * cos, z);
    }
    sample(0, 0, z);
  }
  const pan = smooth(0.38, 0.89, world.intro);
  const availableWidth = vertical ? .86 : .475;
  const availableHeight = vertical ? .34 : .72;
  const scale = Math.min(vertical ? 1.1 : 1, availableWidth / (right - left), availableHeight / (bottom - top));
  const cx = vertical ? .5 : .713, cy = vertical ? .285 + .068 * pan : .52 + .224 * pan;
  const zoom = 1 + (scale - 1) * amount;
  const dx = ((left + right) * .5 * scale - cx) * w;
  const dy = ((top + bottom) * .5 * scale - cy) * h;
  cam.setViewOffset(w * zoom, h * zoom, dx * amount, dy * amount, w, h);
}


/* ------------------------------------------------------------ geometry */
const NX = 110;
const US = Array.from({ length: NX + 1 }, (_, i) => Math.pow(i / NX, 1.7));

function stackGeometry(side: 1 | -1) {
  const top = new THREE.BufferGeometry(), edge = new THREE.BufferGeometry();
  const tp = new Float32Array((NX + 1) * 2 * 3), tuv = new Float32Array((NX + 1) * 2 * 2), ts = new Float32Array((NX + 1) * 2), ti: number[] = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j < 2; j++) {
    const k = i * 2 + j;
    tuv[k * 2] = side > 0 ? US[i] : 1 - US[i];
    tuv[k * 2 + 1] = j ? 0 : 1;
    ts[k] = US[i];
  }
  for (let i = 0; i < NX; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    if (side > 0) ti.push(a, b, c, c, b, d); else ti.push(a, c, b, c, d, b);
  }
  top.setAttribute("position", new THREE.BufferAttribute(tp, 3));
  top.setAttribute("uv", new THREE.BufferAttribute(tuv, 2));
  top.setAttribute("aS", new THREE.BufferAttribute(ts, 1));
  top.setIndex(ti);

  // fore-edge (4 verts) + head and tail profiles ((NX+1)*2 each)
  const count = 4 + (NX + 1) * 4;
  const ep = new Float32Array(count * 3), layer = new Float32Array(count), ei: number[] = [];
  const flip = (tri: number[], rev: boolean) => (rev ? ei.push(tri[0], tri[2], tri[1]) : ei.push(...tri));
  layer.set([0, 1, 0, 1], 0);
  flip([0, 1, 2], side < 0); flip([1, 3, 2], side < 0);
  const head = 4, tail = 4 + (NX + 1) * 2;
  for (let i = 0; i <= NX; i++) { layer[head + i * 2 + 1] = 1; layer[tail + i * 2 + 1] = 1; }
  for (let i = 0; i < NX; i++) {
    const t0 = tail + i * 2, h0 = head + i * 2;
    flip([t0, t0 + 2, t0 + 1], side < 0); flip([t0 + 2, t0 + 3, t0 + 1], side < 0);
    flip([h0, h0 + 2, h0 + 1], side > 0); flip([h0 + 2, h0 + 3, h0 + 1], side > 0);
  }
  edge.setAttribute("position", new THREE.BufferAttribute(ep, 3));
  edge.setAttribute("aLayer", new THREE.BufferAttribute(layer, 1));
  edge.setIndex(ei);

  const update = (o: number) => {
    for (let i = 0; i <= NX; i++) {
      const x = side * US[i] * W, y = topY(US[i], o);
      tp.set([x, y, -D / 2, x, y, D / 2], i * 6);
      ep.set([x, YB, D / 2, x, y, D / 2], (tail + i * 2) * 3);
      ep.set([x, YB, -D / 2, x, y, -D / 2], (head + i * 2) * 3);
    }
    const X = side * W, yt = topY(1, o);
    ep.set([X, YB, -D / 2, X, yt, -D / 2, X, YB, D / 2, X, yt, D / 2], 0);
    top.attributes.position.needsUpdate = edge.attributes.position.needsUpdate = true;
    top.computeVertexNormals(); edge.computeVertexNormals();
    top.computeBoundingSphere(); edge.computeBoundingSphere();
  };
  return { top, edge, update };
}

function boardGeometry(side: 1 | -1) {
  const x0 = side > 0 ? G : -(W + SQ), x1 = side > 0 ? W + SQ : -G, r = 0.075, s = new THREE.Shape();
  if (side > 0) {
    s.moveTo(x0, -DH); s.lineTo(x1 - r, -DH); s.quadraticCurveTo(x1, -DH, x1, -DH + r);
    s.lineTo(x1, DH - r); s.quadraticCurveTo(x1, DH, x1 - r, DH); s.lineTo(x0, DH);
  } else {
    s.moveTo(x1, -DH); s.lineTo(x1, DH); s.lineTo(x0 + r, DH); s.quadraticCurveTo(x0, DH, x0, DH - r);
    s.lineTo(x0, -DH + r); s.quadraticCurveTo(x0, -DH, x0 + r, -DH);
  }
  s.closePath();
  const bev = 0.016;
  const g = new THREE.ExtrudeGeometry(s, { depth: BT - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 4, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bev, 0);
  return g;
}

/** The spine: a bent strip of board joining the two covers, recomputed as the book opens. */
const NSP = 32;
function spineGeometry() {
  const g = new THREE.BufferGeometry(), n = (NSP + 1) * 4;
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [];
  for (let i = 0; i <= NSP; i++) for (let k = 0; k < 4; k++) uv.set([i / NSP, k & 1 ? 1 : 0], (i * 4 + k) * 2);
  // per sample: 0 outer far, 1 outer near, 2 inner far, 3 inner near
  for (let i = 0; i < NSP; i++) {
    const a = i * 4, b = a + 4;
    idx.push(a, a + 1, b, b, a + 1, b + 1); // outer
    idx.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3); // inner
    idx.push(a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); // tail cap
    idx.push(a, b, a + 2, b, b + 2, a + 2); // head cap
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const pr = new THREE.Vector2(), pl = new THREE.Vector2(), c = new THREE.Vector2(), m = new THREE.Vector2(), n2 = new THREE.Vector2(), q = new THREE.Vector2(), tg = new THREE.Vector2();
  const update = (rot: number) => {
    pr.set(G, BT / 2);
    pl.set(-G, BT / 2 - YA).rotateAround(new THREE.Vector2(), rot).add(new THREE.Vector2(0, YA));
    m.addVectors(pr, pl).multiplyScalar(0.5);
    const chord = new THREE.Vector2().subVectors(pl, pr), L = chord.length();
    n2.set(-chord.y, chord.x).divideScalar(Math.max(L, 1e-5));
    c.copy(m).addScaledVector(n2, 2 * Math.max(0.055, L * 0.42));
    for (let i = 0; i <= NSP; i++) {
      const t = i / NSP, it = 1 - t;
      q.set(it * it * pr.x + 2 * it * t * c.x + t * t * pl.x, it * it * pr.y + 2 * it * t * c.y + t * t * pl.y);
      tg.set(2 * it * (c.x - pr.x) + 2 * t * (pl.x - c.x), 2 * it * (c.y - pr.y) + 2 * t * (pl.y - c.y)).normalize();
      const nx = -tg.y * (BT / 2), ny = tg.x * (BT / 2);
      pos.set([q.x + nx, q.y + ny, -DH, q.x + nx, q.y + ny, DH, q.x - nx, q.y - ny, -DH, q.x - nx, q.y - ny, DH], i * 12);
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  };
  return { g, update };
}

/** The page being turned. Arc length is preserved, so it never stretches; it is clamped above both blocks. */
const SN = 80, SZ = 16;
const SS = Array.from({ length: SN + 1 }, (_, i) => Math.pow(i / SN, 1.35));
function sheetGeometry() {
  const g = new THREE.BufferGeometry(), n = (SN + 1) * (SZ + 1);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), as = new Float32Array(n), idx: number[] = [];
  for (let i = 0; i <= SN; i++) for (let j = 0; j <= SZ; j++) {
    const k = i * (SZ + 1) + j;
    uv.set([SS[i], 1 - j / SZ], k * 2);
    as[k] = SS[i];
  }
  for (let i = 0; i < SN; i++) for (let j = 0; j < SZ; j++) {
    const a = i * (SZ + 1) + j, b = a + 1, c = a + SZ + 1, d = c + 1;
    idx.push(a, b, c, c, b, d);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("aS", new THREE.BufferAttribute(as, 1));
  g.setIndex(idx);
  const update = (theta: number) => {
    for (let j = 0; j <= SZ; j++) {
      const zn = j / SZ, z = -D / 2 + zn * D;
      // the near corner is lifted first, as if a reader had hold of it
      const th = Math.min(Math.PI, theta + 0.4 * Math.sin(theta) * zn);
      const B = 1.25 * Math.sin(2 * th) * (0.75 + 0.5 * zn);
      for (let i = 0; i <= SN; i++) {
        const s = SS[i];
        let x: number, y: number;
        if (Math.abs(B) < 1e-4) { x = W * s * Math.cos(th); y = W * s * Math.sin(th); }
        else { x = (W * (Math.sin(th + B * s) - Math.sin(th))) / B; y = (W * (Math.cos(th) - Math.cos(th + B * s))) / B; }
        y += H0;
        const u = Math.abs(x) / W;
        if (u <= 1) y = Math.max(y, topY(u, 1) + EPS);
        pos.set([x, y, z], (i * (SZ + 1) + j) * 3);
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  };
  return { g, update };
}

/** A silk bookmark: comes out between the pages at the tail, crosses the board and lies on the ground. */
function ribbonGeometry() {
  const yTop = topY(0.02, 1);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, yTop - 0.06, D / 2 - 0.08),
    new THREE.Vector3(0.2, yTop - 0.05, D / 2 + 0.006),
    new THREE.Vector3(0.21, YB + 0.03, D / 2 + 0.012),
    new THREE.Vector3(0.22, BT + 0.006, D / 2 + 0.07),
    new THREE.Vector3(0.23, BT + 0.004, DH - 0.02),
    new THREE.Vector3(0.24, BT * 0.55, DH + 0.018),
    new THREE.Vector3(0.26, -0.035, DH + 0.06),
    new THREE.Vector3(0.32, -0.052, DH + 0.24),
    new THREE.Vector3(0.48, -0.054, DH + 0.55),
    new THREE.Vector3(0.36, -0.054, DH + 0.92),
  ], false, "catmullrom", 0.35);
  const N = 120, hw = 0.058, pts = curve.getSpacedPoints(N);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  pts.forEach((p, i) => {
    const t = i / N, cut = i === N ? -0.09 : 0; // forked end
    const back = i === N ? curve.getTangentAt(1).multiplyScalar(cut) : new THREE.Vector3();
    pos.push(p.x - hw, p.y, p.z, p.x + back.x, p.y + back.y, p.z + back.z, p.x + hw, p.y, p.z);
    uv.push(0, t, 0.5, t, 1, t);
    if (i < N) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------ materials */
function pageMaterial(side: THREE.Side) {
  const uniforms = { uFront: { value: null as THREE.Texture | null }, uBack: { value: null as THREE.Texture | null }, uReady: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0, side });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aS; varying vec2 vPUv; varying float vS;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPUv = uv; vS = aS;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uFront; uniform sampler2D uBack; uniform float uReady; varying vec2 vPUv; varying float vS;")
      .replace("#include <map_fragment>", `
        vec3 printed = gl_FrontFacing ? texture2D(uFront, vPUv).rgb : texture2D(uBack, vec2(1. - vPUv.x, vPUv.y)).rgb;
        vec3 pageCol = mix(vec3(.95, .9, .8), printed, uReady);
        pageCol *= mix(.42, 1., smoothstep(0., .18, vS)) * (.965 + .035 * smoothstep(1., .9, vS));
        diffuseColor.rgb *= pageCol;`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += pageCol * .07;");
  };
  return { m, uniforms };
}

function edgeMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: "#efe1bf", roughness: 0.92 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aLayer; varying float vL;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvL = aLayer;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vL;")
      .replace("#include <map_fragment>", `
        float L = vL * 190.;
        float fw = fwidth(L);
        float fade = clamp(1. - fw * .8, 0., 1.);
        float stripe = .5 + .5 * cos(L * 6.2831853);
        float jitter = fract(sin(floor(L) * 91.7) * 4375.5) - .5;
        diffuseColor.rgb *= mix(.92, .86 + .14 * stripe + jitter * .1, fade) * (.8 + .2 * smoothstep(0., .2, vL));`);
  };
  return m;
}

/* ------------------------------------------------------------ component */
type Faces = { L: THREE.Texture[]; R: THREE.Texture[] };

export function GiantBook({ onArt, highQuality = false }: { onArt: () => void; highQuality?: boolean }) {
  const gl = useThree((s) => s.gl);
  const root = useRef<THREE.Group>(null), leftHalf = useRef<THREE.Group>(null), sheetMesh = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null), motes = useRef<THREE.Points>(null);
  const faces = useRef<Faces | null>(null);
  const st = useRef({ open: -1, flip: 0 });

  const parts = useMemo(() => {
    const pageR = pageMaterial(THREE.FrontSide), pageL = pageMaterial(THREE.FrontSide), pageS = pageMaterial(THREE.DoubleSide);
    const cloth = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, bumpScale: 1.2 });
    const cover = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 1, bumpScale: 2.2, envMapIntensity: 1.1 });
    const endpaper = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 });
    const ribbon = new THREE.MeshStandardMaterial({ color: "#c0283a", roughness: 0.34, side: THREE.DoubleSide, envMapIntensity: 0.7 });
    const shadowMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    const moteMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uPx: { value: 1 } },
      vertexShader: `attribute float aR; uniform float uTime, uPx, uHero; varying float vA;
        void main(){ vec3 p = position; float k = fract(aR * 7.31 + uTime * (.05 + aR * .05));
          p.y += k * 6.; p.x *= 1. + k * .8; p.z *= 1. + k * .5; p.x += sin(uTime * .8 + aR * 30.) * .25;
          vA = smoothstep(0., .1, k) * smoothstep(1., .55, k) * uHero;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = uPx * (18. + aR * 40.) / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uLight; varying float vA;
        void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d) * vA; if (a < .01) discard;
          gl_FragColor = vec4(mix(vec3(1., .82, .45), uLight, .3) * 1.4, a);
          #include <colorspace_fragment>
        }`,
    });
    const moteGeo = new THREE.BufferGeometry();
    {
      const N = 140, p = new Float32Array(N * 3), r = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const a = hash(i * 1.7 + 3), b = hash(i * 2.3 + 17);
        p.set([(a - 0.5) * 2.6, topY(Math.abs(a - 0.5) * 0.7, 1), (b - 0.5) * 3.6], i * 3);
        r[i] = hash(i * 3.1 + 41);
      }
      moteGeo.setAttribute("position", new THREE.BufferAttribute(p, 3));
      moteGeo.setAttribute("aR", new THREE.BufferAttribute(r, 1));
    }
    const endGeo = (side: 1 | -1) => {
      const g = new THREE.PlaneGeometry(WB - 0.05, DH * 2 - 0.1);
      g.rotateX(-Math.PI / 2);
      g.translate(side * (G + WB / 2), BT + 0.002, 0);
      return g;
    };
    return {
      right: stackGeometry(1), left: stackGeometry(-1), spine: spineGeometry(), sheet: sheetGeometry(),
      boardR: boardGeometry(1), boardL: boardGeometry(-1), endR: endGeo(1), endL: endGeo(-1), ribbonGeo: ribbonGeometry(),
      pageR, pageL, pageS, edge: edgeMaterial(), cloth, cover, endpaper, ribbon, shadowMat, moteMat, moteGeo,
    };
  }, []);

  const partsRef = useRef<typeof parts | null>(null);
  useEffect(() => {
    partsRef.current = parts;
    return () => {
      parts.right.top.dispose(); parts.right.edge.dispose();
      parts.left.top.dispose(); parts.left.edge.dispose();
      parts.spine.g.dispose(); parts.sheet.g.dispose();
      parts.boardR.dispose(); parts.boardL.dispose();
      parts.endR.dispose(); parts.endL.dispose();
      parts.ribbonGeo.dispose(); parts.moteGeo.dispose();
      parts.pageR.m.dispose(); parts.pageL.m.dispose(); parts.pageS.m.dispose();
      parts.edge.dispose(); parts.cloth.dispose(); parts.cover.dispose();
      parts.endpaper.dispose(); parts.ribbon.dispose();
      parts.shadowMat.dispose(); parts.moteMat.dispose();
    };
  }, [parts]);

  // draw the art, upload it, and only then let the loading screen go
  useEffect(() => {
    const p = partsRef.current;
    if (!p) return;
    let live = true;
    const made: THREE.Texture[] = [];
    const coarse = matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) < 900;
    const hi = gl.capabilities.maxTextureSize >= 8192 && !coarse;
    const aniso = Math.min(highQuality ? 16 : 8, gl.capabilities.getMaxAnisotropy());
    const tex = (c: HTMLCanvasElement, srgb = true, repeat = false) => {
      const t = new THREE.CanvasTexture(c);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      made.push(t);
      return t;
    };
    const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const target = pm.fromScene(room, 0.04), env = target.texture;
    room.dispose();
    pm.dispose();
    const { cover, cloth, ribbon, endpaper, shadowMat } = p;
    // soft contact shadow so the book sits on the paper ground
    const sc = document.createElement("canvas"); sc.width = sc.height = 256;
    const sg = sc.getContext("2d")!, rg = sg.createRadialGradient(128, 128, 8, 128, 128, 128);
    rg.addColorStop(0, "rgba(0,0,0,.6)"); rg.addColorStop(0.5, "rgba(0,0,0,.34)"); rg.addColorStop(1, "rgba(0,0,0,0)");
    sg.fillStyle = rg; sg.fillRect(0, 0, 256, 256);
    shadowMat.map = tex(sc); shadowMat.needsUpdate = true;
    cover.envMap = env; ribbon.envMap = env; cloth.envMap = env; cloth.envMapIntensity = 0.35;
    const yieldFrame = () => new Promise((r) => setTimeout(r, 0));

    (async () => {
      await Promise.all([
        document.fonts.load("100px Caprasimo"),
        document.fonts.load("40px 'Atkinson Hyperlegible Next Variable'"),
        document.fonts.load("700 40px 'Atkinson Hyperlegible Next Variable'"),
      ]).catch(() => {});
      const atlas = await loadImage(atlasUrl()).catch(() => null);
      if (!live) return;
      const pw = hi || (highQuality && !coarse && gl.capabilities.maxTextureSize >= 8192) ? 2048 : 1024; // one face; two faces make a 4096px spread
      const draw = async (k: Parameters<typeof drawPage>[0]) => {
        await yieldFrame();
        if (!live) throw new Error("Book unmounted");
        return tex(drawPage(k, pw, atlas));
      };
      const L0 = await draw("title"), R0 = await draw("dusk"), L1 = await draw("night"), R1 = await draw("day");
      await yieldFrame();
      if (!live) return;
      const art = drawCover(highQuality && gl.capabilities.maxTextureSize >= 4096 && !coarse ? 2048 : hi ? 1024 : 512);
      const color = tex(art.color), bump = tex(art.bump, false), rm = tex(art.rm, false);
      for (const t of [color, bump, rm]) {
        // the front board's outside, seen from above once it is closed: canvas left sits at the spine
        t.repeat.set(-1 / WB, 1 / (2 * DH));
        t.offset.set(-G / WB, 0.5);
      }
      cover.map = color; cover.bumpMap = bump; cover.roughnessMap = rm; cover.metalnessMap = rm; cover.needsUpdate = true;
      const clothTex = tex(drawCloth(highQuality && !coarse ? 2048 : 1024), true, true);
      clothTex.repeat.set(1.6, 1.6);
      cloth.map = clothTex; cloth.bumpMap = clothTex; cloth.needsUpdate = true;
      const endTex = tex(drawEndpaper(highQuality && !coarse ? 2048 : 1024), true, true);
      endTex.repeat.set(1.4, 1.4);
      endpaper.map = endTex; endpaper.needsUpdate = true;
      for (const t of made) if (t !== env) gl.initTexture(t);
      if (!live) return;
      faces.current = { L: [L0, L1], R: [R0, R1] };
      for (const m of [p.pageL, p.pageR, p.pageS]) m.uniforms.uReady.value = 1;
      onArt();
    })().catch((e) => { if (live) { console.warn("Could not prepare 3D textures", e); onArt(); } });

    return () => {
      live = false;
      faces.current = null;
      for (const m of [p.pageL, p.pageR, p.pageS]) {
        m.uniforms.uReady.value = 0;
        m.uniforms.uFront.value = null;
        m.uniforms.uBack.value = null;
      }
      shadowMat.map = null;
      cover.map = cover.bumpMap = cover.roughnessMap = cover.metalnessMap = cover.envMap = null;
      cloth.map = cloth.bumpMap = cloth.envMap = null;
      endpaper.map = null;
      ribbon.envMap = null;
      target.dispose();
      made.forEach((t) => t.dispose());
    };
  }, [gl, onArt, highQuality]);

  useFrame(({ gl: r }, delta) => {
    const p = partsRef.current;
    if (!p) return;
    const dt = Math.min(delta, 0.05), s = st.current;
    const open = smooth(0.05, 0.42, world.intro);
    if (Math.abs(open - s.open) > 1e-5) {
      s.open = open;
      const rot = -Math.PI * (1 - open);
      const o = (1 - Math.cos(Math.PI * open)) / 2; // the pages only bow once the cover is well open
      p.right.update(o); p.left.update(o); p.spine.update(rot);
      if (leftHalf.current) leftHalf.current.rotation.z = rot;
    }

    // one page at a time, from the right-hand block to the left
    if (world.intro >= 1) s.flip += dt * world.motion;
    const dbg = debugHooks()?.flip;
    const t = (dbg ?? s.flip) - 1.2;
    const k = t <= 0 ? -1 : Math.floor(t / CYCLE), ph = t - k * CYCLE, turning = t > 0 && ph < FLIP;
    const a = ((k % 2) + 2) % 2, b = 1 - a, f = faces.current;
    if (f) {
      // while a page turns, the left block still shows the old spread and the right block already shows the new one
      p.pageL.uniforms.uFront.value = turning ? f.L[a] : f.L[b];
      p.pageR.uniforms.uFront.value = f.R[b];
      p.pageS.uniforms.uFront.value = f.R[a];
      p.pageS.uniforms.uBack.value = f.L[b];
    }
    if (sheetMesh.current) {
      sheetMesh.current.visible = turning && open >= 1;
      if (sheetMesh.current.visible) {
        const x = ph / FLIP, e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
        p.sheet.update(Math.PI * e);
      }
    }

    const sink = smooth(0.45, 0.95, world.p);
    if (root.current) root.current.position.y = 0.04 - 5 * sink;
    if (shadow.current) (shadow.current.material as THREE.MeshBasicMaterial).opacity = 1 - smooth(0.4, 0.7, world.p);
    if (motes.current) p.moteMat.uniforms.uPx.value = r.getPixelRatio();
  });

  return (
    <>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, -0.012, 0.15]} scale={[1.35, 1.1, 1]} material={parts.shadowMat} renderOrder={-1}>
        <planeGeometry args={[11, 8]} />
      </mesh>
      <group ref={root}>
        {/* right half: back board, endpaper, page block */}
        <mesh geometry={parts.boardR} material={[parts.cloth, parts.cloth]} />
        <mesh geometry={parts.endR} material={parts.endpaper} />
        <mesh geometry={parts.right.top} material={parts.pageR.m} />
        <mesh geometry={parts.right.edge} material={parts.edge} />
        <mesh geometry={parts.spine.g} material={parts.cloth} />
        <mesh geometry={parts.ribbonGeo} material={parts.ribbon} />
        {/* left half swings round the hinge */}
        <group position={[0, YA, 0]}>
          <group ref={leftHalf}>
            <group position={[0, -YA, 0]}>
              <mesh geometry={parts.boardL} material={[parts.cover, parts.cloth]} />
              <mesh geometry={parts.endL} material={parts.endpaper} />
              <mesh geometry={parts.left.top} material={parts.pageL.m} />
              <mesh geometry={parts.left.edge} material={parts.edge} />
            </group>
          </group>
        </group>
        <mesh ref={sheetMesh} geometry={parts.sheet.g} material={parts.pageS.m} visible={false} frustumCulled={false} />
        <points ref={motes} geometry={parts.moteGeo} material={parts.moteMat} frustumCulled={false} />
      </group>
    </>
  );
}
