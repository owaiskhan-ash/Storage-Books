import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BOOK } from "@/lib/world";

// surface ids: 0 cover art, 1 cloth, 2 page edges, 3 right-hand page, 4 left-hand page
function box(x0: number, x1: number, y: number, z0: number, z1: number, half: number, faces: number[]) {
  const g = new THREE.BoxGeometry(x1 - x0, y * 2, z1 - z0);
  g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const surf = new Float32Array(24), side = new Float32Array(24).fill(half);
  for (let f = 0; f < 6; f++) surf.fill(faces[f], f * 4, f * 4 + 4);
  g.setAttribute("aSurf", new THREE.BufferAttribute(surf, 1));
  g.setAttribute("aHalf", new THREE.BufferAttribute(side, 1));
  return g;
}

/** A book in two hinged halves, so it can open flat or flap like a bird. */
export function createBookGeometry() {
  const { w, h, t } = BOOK;
  const b = 0.012, l = -w / 2, r = w / 2, m = t / 2;
  return mergeGeometries([
    box(l, r, h / 2, m - b, m, 1, [1, 1, 1, 1, 0, 1]),
    box(l + 0.008, r - 0.022, h / 2 - 0.022, 0, m - b, 1, [2, 2, 2, 2, 2, 4]),
    box(l, r, h / 2, -m, -m + b, -1, [1, 1, 1, 1, 1, 0]),
    box(l + 0.008, r - 0.022, h / 2 - 0.022, -m + b, 0, -1, [2, 2, 2, 2, 3, 2]),
    box(l - b, l, h / 2, -m, m, 0, [1, 1, 1, 1, 1, 1]),
  ]);
}

export function createBookMaterial(art: THREE.Texture | null, pages: THREE.Texture | null = null) {
  const uniforms = {
    uArt: { value: art },
    uPages: { value: pages },
    uHasArt: { value: art ? 1 : 0 },
    uHasPages: { value: pages ? 1 : 0 },
  };
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aSurf; attribute float aHalf;
        attribute vec4 aTile; attribute vec3 aCloth; attribute vec2 aOpen; attribute float aLift;
        varying float vSurf; varying vec2 vRaw; varying vec2 vArt; varying vec3 vCloth; varying float vLift;
        vec3 hinge(vec3 v){
          float a = aHalf > .5 ? -aOpen.x : (aHalf < -.5 ? aOpen.y : 0.);
          float c = cos(a), s = sin(a);
          return vec3(v.x*c + v.z*s, v.y, -v.x*s + v.z*c);
        }`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        objectNormal = hinge(objectNormal);`)
      .replace("#include <begin_vertex>", `
        vec3 pivot = vec3(${(-BOOK.w / 2).toFixed(4)}, 0., 0.);
        vec3 transformed = hinge(position - pivot) + pivot;
        vSurf = aSurf; vRaw = uv; vArt = aTile.xy + uv * aTile.zw; vCloth = aCloth; vLift = aLift;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uArt; uniform sampler2D uPages; uniform float uHasArt; uniform float uHasPages;
        varying float vSurf; varying vec2 vRaw; varying vec2 vArt; varying vec3 vCloth; varying float vLift;`)
      .replace("#include <map_fragment>", `
        vec3 art = mix(vCloth, texture2D(uArt, vArt).rgb, uHasArt);
        vec3 paper = vec3(.96,.87,.70);
        vec3 col = art;
        if (vSurf > .5) col = vCloth * .82;
        if (vSurf > 1.5) col = paper * (.86 + .14 * step(.5, fract(vRaw.x * 9.)));
        if (vSurf > 2.5) {
          float right = step(vSurf, 3.5);
          vec3 printed = texture2D(uPages, vec2((vRaw.x + right) * .5, vRaw.y)).rgb;
          float gutter = right > .5 ? vRaw.x : 1. - vRaw.x;
          col = mix(paper, printed, uHasPages) * (.72 + .28 * smoothstep(0., .22, gutter));
        }
        diffuseColor.rgb = col;`)
      // covers carry a little of their own light, so they stay readable at night
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += col * ((vSurf < .5 ? .3 : .1) + (vSurf > 2.5 ? .28 : 0.) + vLift * .35);`);
  };
  return { mat, uniforms };
}
