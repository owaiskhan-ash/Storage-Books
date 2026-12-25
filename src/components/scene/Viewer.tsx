"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Book } from "@/lib/types";
import { coverUrl, prepareFiles } from "@/lib/media";
import { damp, hash, smooth, U, world } from "@/lib/world";
import { createBookGeometry, createBookMaterial } from "./bookMaterial";

/** The bookplate printed inside the front cover. */
function bookplate(book: Book, n: number, total: number) {
  const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 800;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#f8edd6"; g.fillRect(0, 0, 1280, 800);
  g.fillStyle = book.color; g.fillRect(0, 0, 640, 800);
  g.fillStyle = "#ffffff30";
  for (let y = 0; y < 14; y++) for (let x = 0; x < 11; x++) { g.beginPath(); g.arc(x * 62 + (y % 2) * 31, y * 60 + 20, 9, 0, 7); g.fill(); }
  g.fillStyle = "#f8edd6"; g.fillRect(130, 250, 380, 300);
  g.fillStyle = "#16324f"; g.textAlign = "center";
  g.font = "38px Caprasimo, serif"; g.fillText("This book lives in", 320, 345); g.font = "58px Caprasimo, serif"; g.fillText("Storage", 320, 420);
  g.font = "28px 'Atkinson Hyperlegible Next Variable', sans-serif"; g.fillText(`${book.batch === "night" ? "Night" : "Day"} shelf, ${n} of ${total}`, 320, 490);
  g.font = "64px Caprasimo, serif";
  const lines: string[] = []; let line = "";
  for (const w of book.title.split(" ")) { if (g.measureText(`${line} ${w}`).width > 500 && line) { lines.push(line); line = w; } else line = line ? `${line} ${w}` : w; }
  lines.push(line);
  lines.forEach((l, i) => g.fillText(l, 960, 400 - (lines.length - 1) * 36 + i * 74, 540));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function Viewer({ book, books, open }: { book: Book | null; books: Book[]; open: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null), veil = useRef<THREE.Mesh>(null), glitter = useRef<THREE.Points>(null);
  const size = useThree((s) => s.size);
  const st = useRef({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scale: 0, spin: 0, front: 0, age: 9, id: "", home: -1 });
  const gl = useThree((s) => s.gl);
  const { geo, mat, uniforms } = useMemo(() => {
    const geo = createBookGeometry();
    const aOpen = new THREE.InstancedBufferAttribute(new Float32Array(2), 2);
    const cloth = new THREE.InstancedBufferAttribute(new Float32Array(3), 3);
    geo.setAttribute("aTile", new THREE.InstancedBufferAttribute(new Float32Array([0, 0, 1, 1]), 4));
    geo.setAttribute("aCloth", cloth);
    geo.setAttribute("aOpen", aOpen);
    geo.setAttribute("aLift", new THREE.InstancedBufferAttribute(new Float32Array([0.35]), 1));
    const made = createBookMaterial(null);
    made.mat.transparent = true;
    return { geo, ...made };
  }, []);
  const veilMat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { uTop: U.uTop, uA: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy*2.,0.,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform vec3 uTop; uniform float uA; void main(){ float d=length(vUv-vec2(.36,.52)); gl_FragColor=vec4(uTop*.42,uA*(.55+.4*smoothstep(.1,.8,d)));
      #include <colorspace_fragment>
    }`,
  }), []);
  const [gGeo, gMat] = useMemo(() => {
    const N = 110, g = new THREE.BufferGeometry(), v = new Float32Array(N * 3), r = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = hash(i) * 6.28, e = hash(i + 9) * 2 - 1, k = Math.sqrt(1 - e * e); v.set([Math.cos(a) * k, Math.sin(a) * k, e], i * 3); r[i] = hash(i + 60); }
    g.setAttribute("position", new THREE.BufferAttribute(v, 3)); g.setAttribute("aR", new THREE.BufferAttribute(r, 1));
    return [g, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, uniforms: { uAge: { value: 9 }, uPx: { value: 1 } },
      vertexShader: `attribute float aR; uniform float uAge,uPx; varying float vR,vA;
        void main(){ float k=1.-exp(-uAge*(1.6+aR*2.)); vec3 p=position*(.5+aR*1.6)*k; p.y-=uAge*uAge*.18; vR=aR; vA=smoothstep(2.6,.7,uAge)*smoothstep(0.,.08,uAge);
          vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=uPx*(26.+aR*50.)/-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying float vR,vA; void main(){ vec2 q=abs(gl_PointCoord-.5); float s=smoothstep(.5,.2,pow(q.x,.5)+pow(q.y,.5)-.18);
          if(s*vA<.01) discard; gl_FragColor=vec4(mix(vec3(1.4,.95,.3),vec3(1.3),vR),s*vA);
          #include <colorspace_fragment>
        }`,
    })] as const;
  }, []);

  const uniformsRef = useRef<typeof uniforms | null>(null);
  const activeTex = useRef<{ art: THREE.Texture | null; plate: THREE.Texture | null }>({ art: null, plate: null });
  useEffect(() => {
    uniformsRef.current = uniforms;
  }, [uniforms]);
  useEffect(() => () => {
    activeTex.current.art?.dispose();
    activeTex.current.plate?.dispose();
    activeTex.current.art = null;
    activeTex.current.plate = null;
    geo.dispose();
    mat.dispose();
    veilMat.dispose();
    gGeo.dispose();
    gMat.dispose();
  }, [geo, mat, veilMat, gGeo, gMat]);

  useEffect(() => {
    if (!book) return;
    const u = uniformsRef.current;
    const s = st.current, i = books.findIndex((b) => b.id === book.id);
    let live = true;
    const loader = new THREE.TextureLoader();
    const prevArt = activeTex.current.art;
    const prevPlate = activeTex.current.plate;
    activeTex.current.art = null;
    if (u) u.uHasArt.value = 0;
    const clothAttr = mesh.current?.geometry.getAttribute("aCloth") as THREE.InstancedBufferAttribute | undefined;
    if (clothAttr) {
      new THREE.Color(book.color).toArray(clothAttr.array);
      clothAttr.needsUpdate = true;
    }
    const shelf = books.filter((b) => b.batch === book.batch);
    const plate = bookplate(book, shelf.findIndex((b) => b.id === book.id) + 1, shelf.length);
    activeTex.current.plate = plate;
    if (u) {
      u.uPages.value = plate;
      u.uHasPages.value = 1;
    }
    prevPlate?.dispose();
    prevArt?.dispose();
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    if (u) u.uArt.value = null;
    prepareFiles(book).catch(() => null).then(() => {
      if (!live) return;
      loader.load(coverUrl(book), (t) => {
        if (!live) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        activeTex.current.art = t;
        if (uniformsRef.current) {
          uniformsRef.current.uArt.value = t;
          uniformsRef.current.uHasArt.value = 1;
        }
      });
    });
    // lift it from wherever it is flying; from the shelf it comes up from below
    const from = world.flying[i], swap = s.scale > 0.2;
    const sc = new THREE.Vector3();
    if (!swap && from && world.p < 2.7) { from.decompose(s.pos, s.quat, sc); s.scale = Math.max(0.05, sc.x); } else { s.scale = swap ? 0.7 : 0.05; s.home = swap ? 1 : 0; }
    s.id = book.id; s.age = -0.35; s.spin = world.motion ? Math.PI * 2 : 0; s.front = 0; world.drag.set(0, 0);
    return () => { live = false; };
  }, [book, books, gl]);

  const tmpRef = useRef({ off: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler(), m: new THREE.Matrix4(), s: new THREE.Vector3() });
  useFrame(({ camera, gl: r }, delta) => {
    const dt = Math.min(delta, .16), s = st.current, { off, q, e, m, s: sc } = tmpRef.current;
    world.viewing = damp(world.viewing, book ? 1 : 0, 5, dt);
    if (veil.current) {
      const vm = veil.current.material as THREE.ShaderMaterial;
      vm.uniforms.uA.value = world.viewing;
      veil.current.visible = world.viewing > 0.005;
    }
    if (!mesh.current) return;
    const frame = world.reader;
    const asp = size.width / size.height;
    s.front = damp(s.front, book && open ? 2.75 : 0, 4.5, dt);
    s.spin = damp(s.spin, 0, 3.4, dt); s.age += dt;
    const o = s.front / 2.75, fov = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360);
    const maxWidth = Math.max(.24,frame.z) * (.73 + o * .09) * asp;
    const maxHeight = Math.max(.2,frame.w) * (frame.w > .85 ? .64 : .71);
    const dist = Math.max(1.42 / maxHeight, 1.15 * (1 + o) / maxWidth) / fov + .12;
    const sceneHeight = fov * dist;
    off.set((frame.x - .5) * asp * sceneHeight + o * .56,
      (.5 - frame.y) * sceneHeight + Math.sin(world.time * 1.1) * .02, -dist);
    if (!book) off.y -= 3.4;
    if (s.home >= 0) { s.pos.copy(off).add(e2.set(s.home ? 1.2 : 0, s.home ? 0 : -2.4, 0)).applyQuaternion(camera.quaternion).add(camera.position); s.home = -1; }
    off.applyQuaternion(camera.quaternion).add(camera.position);
    s.pos.x = damp(s.pos.x, off.x, 5, dt); s.pos.y = damp(s.pos.y, off.y, 5, dt); s.pos.z = damp(s.pos.z, off.z, 5, dt);
    e.set(world.drag.y + Math.sin(world.time * 0.7) * 0.04 - world.pointer.y * 0.1, world.drag.x - 0.31 * (1 - o) + s.spin + Math.sin(world.time * 0.5) * 0.08 + world.pointer.x * 0.16, 0);
    q.copy(camera.quaternion).multiply(e3.setFromEuler(e));
    s.quat.slerp(q, 1 - Math.exp(-9 * dt));
    s.scale = damp(s.scale, book ? 1.42 : 0, book ? 5 : 6, dt);
    m.compose(s.pos, s.quat, sc.setScalar(Math.max(0.0001, s.scale)));
    mesh.current.setMatrixAt(0, m); mesh.current.instanceMatrix.needsUpdate = true; mesh.current.visible = s.scale > 0.01;
    const openAttr = mesh.current.geometry.getAttribute("aOpen") as THREE.InstancedBufferAttribute;
    openAttr.setXY(0, s.front + 0.03, 0);
    openAttr.needsUpdate = true;
    if (glitter.current) {
      const gm = glitter.current.material as THREE.ShaderMaterial;
      glitter.current.visible = !!book && s.age > 0 && s.age < 2.7 && world.motion > 0;
      glitter.current.position.copy(s.pos);
      gm.uniforms.uAge.value = Math.max(0, s.age);
      gm.uniforms.uPx.value = r.getPixelRatio();
    }
  });
  return (
    <>
      <mesh ref={veil} material={veilMat} renderOrder={100} frustumCulled={false}><planeGeometry args={[1, 1]} /></mesh>
      <points ref={glitter} geometry={gGeo} material={gMat} renderOrder={101} frustumCulled={false} />
      <instancedMesh ref={mesh} args={[geo, mat, 1]} renderOrder={102} frustumCulled={false} raycast={() => null} />
    </>
  );
}
const e2 = new THREE.Vector3(), e3 = new THREE.Quaternion();
