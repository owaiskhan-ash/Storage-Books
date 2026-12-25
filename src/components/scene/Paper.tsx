"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { hash, U, world, smooth } from "@/lib/world";

const NOISE = /* glsl */ `
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float grain(vec2 p){ return n2(p*9.)*.5+n2(p*31.)*.5; }`;

/* ---------- sky dome with a picture-book sunburst ---------- */
export function SkyDome() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: `varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${NOISE}
      varying vec3 vDir; uniform vec3 uTop,uHorizon,uMood,uSun; uniform float uTime;
      void main(){
        vec3 d=normalize(vDir);
        float g=pow(clamp(d.y*1.35+.02,0.,1.),.6);
        // the sky is banded like stacked sheets of coloured paper
        float bands=floor(g*11.+n2(d.xz*3.)*.5)/11.;
        vec3 col=mix(uHorizon,uTop,mix(g,bands,.55));
        vec3 s=normalize(uSun), r=normalize(cross(s,vec3(0,1,0))), u=cross(r,s);
        float ang=atan(dot(d,u),dot(d,r)), dist=acos(clamp(dot(d,s),-1.,1.));
        float ray=smoothstep(-.08,.08,sin(ang*14.+uTime*.05));
        col+=ray*exp(-dist*1.7)*(uMood.x*vec3(.22,.1,.05)+uMood.z*vec3(.10,.09,.05));
        col+=exp(-dist*5.)*(uMood.x*vec3(.4,.2,.1)+uMood.z*vec3(.2,.18,.1));
        // pin-prick stars
        vec2 q=vec2(atan(d.z,d.x)*26.,d.y*34.); vec2 id=floor(q);
        float st=h2(id); vec2 o=vec2(h2(id+3.),h2(id+7.))*.6+.2;
        float tw=.55+.45*sin(uTime*1.6+st*60.);
        float star=smoothstep(.09,.0,length(fract(q)-o))*step(.72,st)*tw*smoothstep(.05,.35,d.y);
        col+=star*(uMood.y*1.3+uMood.x*.35);
        col*=.975+.05*grain(d.xy*14.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  }), []);
  useEffect(() => () => { mat.dispose(); }, [mat]);
  return <mesh renderOrder={-100} material={mat} frustumCulled={false}><sphereGeometry args={[95, 48, 32]} /></mesh>;
}

/* ---------- concentric rings of cut paper: hills, firs, peaks, clouds ---------- */
type RingSpec = { r: number; h: number; base: number; kind: 0 | 1 | 2 | 3; depth: number; seed: number; spin: number };
const RINGS: RingSpec[] = [
  { r: 74, h: 24, base: -2, kind: 2, depth: 1, seed: 1, spin: 0.001 },
  { r: 64, h: 30, base: 8, kind: 3, depth: 0.9, seed: 9, spin: 0.006 },
  { r: 58, h: 17, base: -2, kind: 0, depth: 0.8, seed: 4, spin: -0.0015 },
  { r: 46, h: 13, base: -2, kind: 1, depth: 0.6, seed: 2, spin: 0.002 },
  { r: 42, h: 22, base: 7, kind: 3, depth: 0.4, seed: 5, spin: -0.009 },
  { r: 36, h: 9, base: -2, kind: 0, depth: 0.42, seed: 7, spin: -0.0025 },
  { r: 28, h: 8, base: -1.5, kind: 1, depth: 0.22, seed: 3, spin: 0.003 },
  { r: 21, h: 4, base: -1.2, kind: 0, depth: 0.06, seed: 6, spin: -0.003 },
];

function Ring({ spec, order }: { spec: RingSpec; order: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false,
    uniforms: { ...U, uR: { value: spec.r }, uH: { value: spec.h }, uKind: { value: spec.kind }, uDepth: { value: spec.depth }, uSeed: { value: spec.seed } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${NOISE}
      varying vec2 vUv; uniform float uR,uH,uKind,uDepth,uSeed,uTime; uniform vec3 uNear,uFar,uCloud,uTop,uMood;
      const float TAU=6.2831853;
      float hill(float a){ return .5+.2*sin(a*3.+uSeed)+.16*sin(a*7.+uSeed*2.3)+.07*sin(a*17.+uSeed*5.); }
      float tier(vec2 p,float w,float top,float base){ // one bough: an isosceles triangle
        vec2 n=normalize(vec2(top-base,w)); return max(dot(vec2(abs(p.x),p.y-top),n),base-p.y);
      }
      float firs(float a,float y){
        float n=floor(TAU*uR/2.6), x=a/TAU*n, best=9.;
        for(int k=-1;k<=1;k++){
          float id=mod(floor(x)+float(k),n), s=.75+.85*h1(id+uSeed*3.);
          float gy=hill((floor(x)+float(k)+.5)/n*TAU)*.5*uH-.3;
          vec2 q=vec2((fract(x)-float(k)-.5-(h1(id+uSeed*13.)-.5)*.5)*2.6,y-gy)/s;
          float d=min(tier(q,.5,3.9,2.4),min(tier(q,.74,3.1,1.35),tier(q,1.,2.2,.35)));
          d=min(d,max(abs(q.x)-.13,abs(q.y)-.5)); best=min(best,d*s);
        }
        return best;
      }
      float peak(float a){
        float x=a/TAU*13.+uSeed, m=0.;
        for(int k=-1;k<=1;k++){ float id=mod(floor(x)+float(k),13.); m=max(m,(.55+.4*h1(id+uSeed))*(1.-abs(fract(x)-float(k)-.5)*.85)); }
        return m+.015*sin(a*90.);
      }
      float cloud(vec2 p){ // signed distance, negative inside
        float w=17., n=floor(TAU*uR/w), x=p.x/TAU*n, id=floor(x);
        float r=h1(id+uSeed*7.); vec2 q=vec2((fract(x)-.5)*w,p.y*uH-uH*(.18+.55*h1(id+uSeed)));
        q.x+=sin(uTime*.12+r*9.)*.6; float s=.7+.55*r; q/=s;
        float d=length(q-vec2(-2.6,.0))-1.15;
        d=min(d,length(q-vec2(-1.1,.75))-1.55); d=min(d,length(q-vec2(1.,.5))-1.35); d=min(d,length(q-vec2(2.5,-.05))-1.);
        d=max(d,-q.y-.75);
        return (r<.22?9.:d)*s;
      }
      void main(){
        float a=vUv.x*TAU, y=vUv.y*uH, d; vec3 col;
        if(uKind>2.5){ d=cloud(vec2(a,vUv.y)); col=mix(uCloud,uTop,uDepth*.35); }
        else {
          float h=uKind<.5?hill(a)*.8:(uKind<1.5?hill(a)*.5:peak(a));
          d=(y-h*uH)*.8; if(uKind>.5&&uKind<1.5) d=min(d,firs(a,y)); col=mix(uNear,uFar,uDepth);
          if(uKind>1.5){ float cap=smoothstep(.0,.03,vUv.y-h*.74-.03*sin(a*70.)); col=mix(col,mix(col,vec3(1.),.55),cap*(uMood.y+uMood.z*.7+uMood.x*.35)); }
        }
        float aa=fwidth(d)+.0001;
        float inside=1.-smoothstep(-aa,aa,d);
        float rim=smoothstep(-.16-aa,-.16,d)*inside;            // lit cut edge
        col+=rim*(.038+.055*uMood.x+.09*uMood.y+.1*uMood.z);
        col*=.95+.1*grain(vec2(a*uR,y)*.5);
        col*=.86+.14*smoothstep(-6.,0.,d);
        float shadow=.30*exp(-max(d,0.)*1.5);                    // falls on the sheet behind
        gl_FragColor=vec4(mix(uNear*.25,col,inside),max(inside,shadow));
        #include <colorspace_fragment>
      }`,
  }), [spec]);
  useEffect(() => () => { mat.dispose(); }, [mat]);
  useFrame(() => { if (ref.current) ref.current.rotation.y = world.time * spec.spin + world.p * spec.spin * 60; });
  return (
    <mesh ref={ref} material={mat} renderOrder={order} position-y={spec.base + spec.h / 2} frustumCulled={false}>
      <cylinderGeometry args={[spec.r, spec.r, spec.h, 96, 1, true]} />
    </mesh>
  );
}

export function PaperRings() {
  const ground = useMemo(() => new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${NOISE} varying vec2 vP; uniform vec3 uNear,uLight;
      void main(){ float r=length(vP), w=r+.6*sin(atan(vP.y,vP.x)*5.); float e=fract(w/2.6);
        vec3 c=uNear*(.8+.05*floor(w/2.6)); c+=smoothstep(.95,1.,e)*.06; c*=.82+.18*smoothstep(0.,.25,e);
        c+=uLight*.12*exp(-r*.22); c*=.94+.12*grain(vP*.6);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }), []);
  useEffect(() => () => { ground.dispose(); }, [ground]);
  return (
    <>
      {RINGS.map((s, i) => <Ring key={i} spec={s} order={-60 + i} />)}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} material={ground}><circleGeometry args={[21, 72]} /></mesh>
    </>
  );
}

/* ---------- sun, moon and the stars on strings ---------- */
function burst(points: number, inner: number, outer: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? inner : outer;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

export const MOON = new THREE.Vector3(0, 9, -5);

export function Celestial() {
  const sun = useRef<THREE.Group>(null), a = useRef<THREE.Mesh>(null), b = useRef<THREE.Mesh>(null), moon = useRef<THREE.Group>(null);
  const sunMats = useMemo(() => [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()], []);
  const rays = useMemo(() => [burst(18, 1.12, 1.55), burst(18, 1.05, 1.32)], []);
  const moonMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec3 vN,vP; void main(){ vN=normalize(normalMatrix*normal); vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${NOISE} varying vec3 vN,vP;
      void main(){
        float n=n2(vP.xy*1.1+4.)*.6+n2(vP.yz*1.7+9.)*.4;
        float lv=floor(n*6.)/6., edge=smoothstep(.86,1.,fract(n*6.));
        vec3 c=mix(vec3(.80,.72,.55),vec3(1.12,1.04,.84),lv+.2); c-=edge*.10;
        float l=dot(normalize(vN),normalize(vec3(.5,.45,.75))); c*=.55+.55*smoothstep(-.2,.9,l);
        gl_FragColor=vec4(c*1.12,1.);
        #include <colorspace_fragment>
      }`,
  }), []);
  useEffect(() => () => { sunMats.forEach((m) => m.dispose()); moonMat.dispose(); }, [sunMats, moonMat]);
  useFrame(() => {
    const m = world.mood, day = m.z, dusk = m.x, sum = Math.max(day + dusk, 0.001), d = day / sum;
    if (sun.current) {
      sun.current.position.set(THREE.MathUtils.lerp(-1, 8, d), THREE.MathUtils.lerp(6.4, 19, d) - 26 * smooth(0, 1, m.y) + 22 * d * smooth(2.2, 2.9, world.p), -27);
      U.uSun.value.copy(sun.current.position);
      sun.current.lookAt(0, 6, 12);
      sun.current.scale.setScalar(THREE.MathUtils.lerp(3.55, 3.6, d));
      sunMats[0].color.setRGB(1.27, 0.63 + d * 0.41, 0.2 + d * 0.05);
      sunMats[1].color.setRGB(1.0, 0.27 + d * 0.5, 0.15);
      sunMats[2].color.setRGB(0.98, 0.42 + d * 0.38, 0.22 + d * 0.08);
    }
    if (a.current) a.current.rotation.z = world.time * 0.06;
    if (b.current) b.current.rotation.z = -world.time * 0.045;
    if (moon.current) {
      const up = smooth(2.2, 2.9, world.p);
      moon.current.position.set(MOON.x + 11 * up, MOON.y - 22 * (1 - smooth(0.1, 0.95, m.y)) + 33 * up, MOON.z - 13 * up);
      moon.current.visible = m.y > 0.08;
      moon.current.rotation.set(0, world.time * 0.05, Math.sin(world.time * 0.4) * 0.03);
    }
  });
  return (
    <>
      <group ref={sun}>
        <mesh material={sunMats[0]} position-z={0.1}><circleGeometry args={[1, 64]} /></mesh>
        <mesh ref={a} material={sunMats[1]}><shapeGeometry args={[rays[0]]} /></mesh>
        <mesh ref={b} material={sunMats[2]} position-z={0.05}><shapeGeometry args={[rays[1]]} /></mesh>
      </group>
      <group ref={moon}>
        <mesh material={moonMat}><sphereGeometry args={[2.3, 64, 48]} /></mesh>
        <mesh position-y={17}><cylinderGeometry args={[0.018, 0.018, 30, 6]} /><meshBasicMaterial color="#c9d8ff" transparent opacity={0.6} /></mesh>
      </group>
    </>
  );
}

const STAR_COUNT = 34;
export function HangingStars() {
  const stars = useRef<THREE.InstancedMesh>(null), strings = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    // a folded paper star: raised centre, five creased points
    const s = [0], idx: number[] = [], n = 10;
    s.push(0, 0.22, 0, 0, -0.22);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.4 : 1; s.push(Math.cos(a) * r, Math.sin(a) * r, 0); }
    for (let i = 0; i < n; i++) { const p = 2 + i, q = 2 + ((i + 1) % n); idx.push(0, p, q, 1, q, p); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(s, 3));
    g.setIndex(idx);
    const flat = g.toNonIndexed(); flat.computeVertexNormals();
    g.dispose();
    return flat;
  }, []);
  useEffect(() => () => { geo.dispose(); }, [geo]);
  const starObj = useRef(new THREE.Object3D());
  useFrame(() => {
    if (!stars.current || !strings.current) return;
    const o = starObj.current, w = world.mood.y * (1 - smooth(2.2, 2.7, world.p)), t = world.time;
    for (let i = 0; i < STAR_COUNT; i++) {
      const side = i % 2 ? 1 : -1, sway = Math.sin(t * 0.7 + i) * 0.12;
      const x = side * (3 + hash(i) * 11), z = -13 + hash(i + 50) * 13;
      const y = 4.5 + hash(i + 90) * 11 + 18 * (1 - smooth(hash(i + 7) * 0.4, 0.6 + hash(i + 7) * 0.4, w));
      const s = 0.2 + hash(i + 20) * 0.34;
      o.position.set(x + sway, y, z); o.rotation.set(0, t * (0.3 + hash(i) * 0.5) + i, sway * 0.6); o.scale.setScalar(s); o.updateMatrix();
      stars.current.setMatrixAt(i, o.matrix);
      o.position.set(x + sway * 0.5, y + s + 12, z); o.rotation.set(0, 0, -sway * 0.02); o.scale.set(1, 24, 1); o.updateMatrix();
      strings.current.setMatrixAt(i, o.matrix);
    }
    stars.current.instanceMatrix.needsUpdate = strings.current.instanceMatrix.needsUpdate = true;
    stars.current.visible = strings.current.visible = w > 0.01;
  });
  return (
    <>
      <instancedMesh ref={stars} args={[geo, undefined, STAR_COUNT]} frustumCulled={false}>
        <meshStandardMaterial color="#ffd23f" emissive="#ffb52e" emissiveIntensity={0.55} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={strings} args={[undefined, undefined, STAR_COUNT]} frustumCulled={false}>
        <cylinderGeometry args={[0.008, 0.008, 1, 4]} /><meshBasicMaterial color="#c9d8ff" transparent opacity={0.4} />
      </instancedMesh>
    </>
  );
}

/* ---------- snow at night, paper confetti by day, embers at dusk ---------- */
export function Flecks() {
  const N = 700;
  const [geo, mat] = useMemo(() => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), r = new Float32Array(N);
    for (let i = 0; i < N; i++) { p.set([(hash(i) - 0.5) * 36, hash(i + 999) * 22, (hash(i + 555) - 0.5) * 30 - 2], i * 3); r[i] = hash(i + 77); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aR", new THREE.BufferAttribute(r, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 1 } },
      vertexShader: `attribute float aR; uniform float uTime,uPx; uniform vec3 uMood; varying float vR; varying float vA;
        void main(){ vec3 p=position; float fall=mix(.35+aR*.5,-.25-aR*.35,uMood.x);
          p.y=mod(p.y-uTime*fall,22.); p.x+=sin(uTime*(.4+aR)+aR*40.)*.7; p.z+=cos(uTime*.4+aR*30.)*.5;
          vec4 mv=modelViewMatrix*vec4(p,1.); vR=aR; vA=smoothstep(0.,2.,p.y)*smoothstep(22.,18.,p.y)*smoothstep(1.,4.,-mv.z);
          gl_PointSize=uPx*(28.+aR*52.)/-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uFleck,uMood; uniform float uTime; varying float vR,vA;
        void main(){ vec2 q=gl_PointCoord-.5; float t=uTime*(1.+vR*2.)+vR*30.; mat2 m=mat2(cos(t),-sin(t),sin(t),cos(t));
          vec2 k=m*q; k.x/=max(.25,abs(cos(t*.8))); float sq=step(max(abs(k.x),abs(k.y)),.26);
          float dot_=smoothstep(.5,.2,length(q));
          vec3 paper=vR<.25?vec3(1.,.72,.12):vR<.5?vec3(.9,.2,.13):vR<.75?vec3(1.):vec3(.1,.35,.6);
          float a=mix(dot_*.8,sq*step(.62,fract(vR*7.)),uMood.z)*vA;
          if(a<.01) discard; gl_FragColor=vec4(mix(uFleck*(1.+uMood.x*.6),paper,uMood.z),a);
          #include <colorspace_fragment>
        }`,
    });
    return [g, m];
  }, []);
  const ptsRef = useRef<THREE.Points>(null);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame(({ gl }) => {
    const m = ptsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (m) m.uniforms.uPx.value = gl.getPixelRatio();
  });
  return <points ref={ptsRef} geometry={geo} material={mat} frustumCulled={false} renderOrder={10} />;
}

/* ---------- loose pages caught in the updraft ---------- */
export function LoosePages() {
  const N = 22;
  const [geo, mat] = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(0.55, 0.72, 6, 4);
    g.index = p.index; g.setAttribute("position", p.attributes.position); g.setAttribute("uv", p.attributes.uv);
    p.dispose();
    g.setAttribute("aI", new THREE.InstancedBufferAttribute(Float32Array.from({ length: N }, (_, i) => i), 1));
    g.instanceCount = N;
    return [g, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: U,
      vertexShader: `${NOISE} attribute float aI; uniform float uTime,uHero; varying vec2 vUv; varying float vL;
        mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
        void main(){ vUv=uv; float r=h1(aI), lane=mod(aI,2.), slot=floor(aI/2.);
          // evenly spaced on two opposite helices, so no two sheets ever share the same air
          float k=fract(slot/${(N / 2).toFixed(1)}+uTime*.022);
          float a=k*13.+lane*3.14159+uTime*.22, y=5.3+k*10., R=.9+pow(k,1.2)*2.6;
          vec3 p=position; p.z+=.12*sin(p.x*5.+uTime*3.+r*9.);
          mat3 m=ry(a+uTime*(.5+r*.4))*rx(sin(uTime*(.7+r)+r*6.)*1.1); p=m*p*smoothstep(0.,.1,k)*smoothstep(1.,.85,k)*uHero;
          vL=.65+.35*abs((m*vec3(0,0,1)).y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(cos(a)*R,y,sin(a)*R),1.); }`,
      fragmentShader: `uniform vec3 uLight; varying vec2 vUv; varying float vL;
        void main(){ float line=step(.5,fract(vUv.y*11.))*step(.15,vUv.x)*step(vUv.x,.85)*step(.14,vUv.y)*step(vUv.y,.86);
          vec3 c=mix(vec3(.96,.89,.74),uLight,.2)*vL; c=mix(c,c*vec3(.6,.68,.78),line*.6); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    })];
  }, []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}
