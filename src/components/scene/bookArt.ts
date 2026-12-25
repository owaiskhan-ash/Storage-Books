/**
 * Everything printed on the giant book, drawn as vector art so it stays sharp at any resolution.
 * Pages are laid out on a 1000-unit-wide sheet and scaled to the canvas, so the same drawing makes a
 * 2048px face (a 4096px spread) on capable machines and a lighter one on phones.
 */
export const PAGE_W = 1000;
export const PAGE_H = Math.round((1000 * 5) / 3.7); // page proportions match the 3D page: 3.7 wide, 5 deep
export const COVER_RATIO = 5.28 / 3.77; // board height over board width

export type PageKind = "title" | "dusk" | "night" | "day";

const DISPLAY = "Caprasimo, 'Cooper Black', Georgia, serif";
const TEXT = "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif";
const NAVY = "#16324f";
const RED = "#b8321f";

type G = CanvasRenderingContext2D;
type Path = (g: G) => void;

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

let grainTile: HTMLCanvasElement | null = null;
/** A small tile of paper fibre, repeated across every sheet. */
function grain() {
  if (grainTile) return grainTile;
  const c = makeCanvas(256, 256), g = c.getContext("2d")!, img = g.createImageData(256, 256), r = rng(11);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 46;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.lineWidth = 0.7;
  for (let i = 0; i < 110; i++) {
    const x = r() * 256, y = r() * 256, a = r() * Math.PI, l = 6 + r() * 20;
    g.strokeStyle = r() > 0.5 ? "rgba(0,0,0,.10)" : "rgba(255,255,255,.12)";
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  grainTile = c;
  return c;
}

function overlayGrain(g: G, strength: number) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = strength;
  g.fillStyle = g.createPattern(grain(), "repeat")!;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.restore();
}

/* ----------------------------------------------------------------- shapes */
const circle = (cx: number, cy: number, r: number): Path => (g) => { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2); };
const star = (cx: number, cy: number, r: number, ri = r * 0.45, n = 5, rot = -Math.PI / 2): Path => (g) => {
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n, rr = i % 2 ? ri : r, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath();
};
const hills = (x0: number, x1: number, base: number, amp: number, f: number, ph: number, bottom: number): Path => (g) => {
  g.moveTo(x0, bottom);
  for (let x = x0; x <= x1 + 0.1; x += 5) {
    g.lineTo(x, base - amp * (0.55 * Math.sin(x * f + ph) + 0.3 * Math.sin(x * f * 2.3 + ph * 1.7) + 0.15 * Math.sin(x * f * 5.1 + ph * 0.3)));
  }
  g.lineTo(x1, bottom);
  g.closePath();
};
const cloud = (cx: number, cy: number, s: number): Path => (g) => {
  for (const [dx, dy, r] of [[-1.15, 0.12, 0.5], [-0.45, -0.22, 0.72], [0.42, -0.12, 0.62], [1.1, 0.14, 0.44]]) {
    const x = cx + dx * s, y = cy + dy * s;
    g.moveTo(x + r * s, y);
    g.arc(x, y, r * s, 0, Math.PI * 2);
  }
  g.rect(cx - 1.15 * s, cy + 0.05 * s, 2.3 * s, 0.5 * s);
};
const fir = (x: number, base: number, h: number): Path => (g) => {
  const w = h * 0.42;
  for (let k = 0; k < 3; k++) {
    const ty = base - h + k * h * 0.24, by = base - h * 0.42 + k * h * 0.2, ww = w * (0.5 + k * 0.3);
    g.moveTo(x, ty);
    g.lineTo(x + ww, by);
    g.lineTo(x - ww, by);
    g.closePath();
  }
  g.rect(x - h * 0.045, base - h * 0.26, h * 0.09, h * 0.26);
};
const crescent = (cx: number, cy: number, r: number): Path => (g) => {
  g.moveTo(cx + r * Math.cos(-1.1), cy + r * Math.sin(-1.1));
  g.arc(cx, cy, r, -1.1, Math.PI * 0.62 + 1.1 - 0.2, false);
  g.arc(cx + r * 0.42, cy - r * 0.22, r * 0.82, Math.PI * 0.75, -1.25, true);
  g.closePath();
};

/** One sheet of cut paper: a soft drop shadow underneath and a lit edge where the blade went. */
function cut(g: G, S: number, path: Path, fill: string | CanvasGradient, lift = 1) {
  g.save();
  g.shadowColor = "rgba(28,16,40,.40)";
  g.shadowBlur = 10 * S * lift;
  g.shadowOffsetX = 1.6 * S * lift;
  g.shadowOffsetY = 5 * S * lift;
  g.fillStyle = fill;
  g.beginPath();
  path(g);
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  path(g);
  g.clip();
  g.strokeStyle = "rgba(255,247,228,.26)";
  g.lineWidth = 3.4;
  g.beginPath();
  path(g);
  g.stroke();
  g.restore();
}

/** A real cover from the library, printed as a small book with a page edge and shadow. */
function coverTile(g: G, S: number, atlas: CanvasImageSource | null, i: number, x: number, y: number, w: number, rot: number) {
  const h = w * 1.24;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.shadowColor = "rgba(20,10,30,.45)";
  g.shadowBlur = 8 * S;
  g.shadowOffsetY = 4 * S;
  g.fillStyle = "#efe0bf";
  g.fillRect(-w / 2 + w * 0.05, -h / 2 + h * 0.03, w, h);
  g.shadowColor = "transparent";
  if (atlas) g.drawImage(atlas, (i % 10) * 320, Math.floor(i / 10) * 400, 320, 400, -w / 2, -h / 2, w, h);
  else {
    g.fillStyle = ["#e2452f", "#3aa5dc", "#ffd23f", "#2b7f6b", "#8e5bd6"][i % 5];
    g.fillRect(-w / 2, -h / 2, w, h);
  }
  const sh = g.createLinearGradient(-w / 2, 0, -w / 2 + w * 0.12, 0);
  sh.addColorStop(0, "rgba(0,0,0,.28)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = sh;
  g.fillRect(-w / 2, -h / 2, w * 0.12, h);
  g.restore();
}

/* ----------------------------------------------------------------- type */
function spaced(g: G, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text], ws = chars.map((c) => g.measureText(c).width);
  let x = cx - (ws.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)) / 2;
  g.textAlign = "left";
  chars.forEach((c, i) => { g.fillText(c, x, y); x += ws[i] + spacing; });
}

/** Justified paragraph with an optional drop cap. Returns the baseline below the last line. */
function paragraph(g: G, text: string, x: number, y: number, maxW: number, size: number, lh: number, dropCap = false) {
  let body = text, capW = 0;
  if (dropCap) {
    g.save();
    g.font = `${lh * 2.9}px ${DISPLAY}`;
    g.fillStyle = RED;
    g.textAlign = "left";
    g.fillText(text[0], x, y + lh * 1.92);
    capW = g.measureText(text[0]).width + size * 0.45;
    g.restore();
    body = text.slice(1);
  }
  g.font = `${size}px ${TEXT}`;
  g.fillStyle = "#2a2a2e";
  g.textAlign = "left";
  const words = body.split(" "), lines: string[][] = [];
  let cur: string[] = [];
  const room = (n: number) => maxW - (dropCap && n < 3 ? capW : 0);
  for (const w of words) {
    const test = [...cur, w].join(" ");
    if (cur.length && g.measureText(test).width > room(lines.length)) { lines.push(cur); cur = [w]; } else cur.push(w);
  }
  if (cur.length) lines.push(cur);
  const space = g.measureText(" ").width;
  lines.forEach((ws, n) => {
    const x0 = x + (dropCap && n < 3 ? capW : 0), last = n === lines.length - 1;
    const widths = ws.map((w) => g.measureText(w).width), total = widths.reduce((a, b) => a + b, 0);
    const gap = last || ws.length < 2 ? space : (room(n) - total) / (ws.length - 1);
    let xx = x0;
    ws.forEach((w, i) => { g.fillText(w, xx, y + n * lh); xx += widths[i] + gap; });
  });
  return y + lines.length * lh;
}

function folio(g: G, label: string, cx: number) {
  g.font = `600 22px ${TEXT}`;
  g.fillStyle = "#8a7a5c";
  spaced(g, label, cx, PAGE_H - 70, 6);
}

function heading(g: G, kicker: string, title: string, cx: number, y: number, size = 64) {
  g.font = `700 21px ${TEXT}`;
  g.fillStyle = RED;
  spaced(g, kicker.toUpperCase(), cx, y, 7);
  g.font = `${size}px ${DISPLAY}`;
  g.fillStyle = NAVY;
  g.textAlign = "center";
  g.fillText(title, cx, y + size * 1.12);
}

function ornament(g: G, cx: number, y: number, w: number) {
  g.strokeStyle = "#b9a37a";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - w / 2, y); g.lineTo(cx - 14, y);
  g.moveTo(cx + 14, y); g.lineTo(cx + w / 2, y);
  g.stroke();
  g.fillStyle = RED;
  g.beginPath(); star(cx, y, 10, 4.5, 4, 0)(g); g.fill();
}

/* ----------------------------------------------------------------- pages */
function paperBase(g: G, gutterLeft: boolean, seed: number) {
  const grd = g.createLinearGradient(0, 0, 0, PAGE_H);
  grd.addColorStop(0, "#f9efda");
  grd.addColorStop(1, "#f2e4c6");
  g.fillStyle = grd;
  g.fillRect(0, 0, PAGE_W, PAGE_H);
  const r = rng(seed);
  for (let i = 0; i < 16; i++) {
    const x = r() * PAGE_W, y = r() * PAGE_H, rad = 10 + r() * 46, rg = g.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, "rgba(168,118,58,.05)");
    rg.addColorStop(1, "rgba(168,118,58,0)");
    g.fillStyle = rg;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // the fore-edge is handled more, so it is a touch warmer
  const fx = gutterLeft ? PAGE_W : 0, e = g.createLinearGradient(fx, 0, gutterLeft ? PAGE_W - 70 : 70, 0);
  e.addColorStop(0, "rgba(150,105,50,.10)");
  e.addColorStop(1, "rgba(150,105,50,0)");
  g.fillStyle = e;
  g.fillRect(0, 0, PAGE_W, PAGE_H);
}

function framedPanel(g: G, x: number, y: number, w: number, h: number, draw: () => void) {
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 10);
  g.clip();
  draw();
  g.restore();
  g.strokeStyle = NAVY;
  g.lineWidth = 3;
  g.beginPath(); g.roundRect(x, y, w, h, 10); g.stroke();
  g.strokeStyle = "#c9b48c";
  g.lineWidth = 1.5;
  g.beginPath(); g.roundRect(x - 12, y - 12, w + 24, h + 24, 16); g.stroke();
}

function duskScene(g: G, S: number, atlas: CanvasImageSource | null, x: number, y: number, w: number, h: number) {
  const bands = ["#123f68", "#21507a", "#3f5c86", "#6c5d88", "#99607f", "#bd6877", "#d9786c", "#ec916c", "#fbab76", "#ffc48c"];
  bands.forEach((c, i) => {
    const yy = y + i * h * 0.07;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, yy);
    for (let xx = x; xx <= x + w + 1; xx += 8) g.lineTo(xx, yy + Math.sin(xx * 0.013 + i * 1.3) * 5);
    g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
  });
  const cx = x + w * 0.5, sunY = y + h * 0.55;
  g.fillStyle = "rgba(255,232,190,.10)";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    g.beginPath(); g.moveTo(cx, sunY);
    g.lineTo(cx + Math.cos(a) * w, sunY + Math.sin(a) * w);
    g.lineTo(cx + Math.cos(a + 0.12) * w, sunY + Math.sin(a + 0.12) * w);
    g.closePath(); g.fill();
  }
  cut(g, S, star(cx, sunY, 128, 98, 20, 0), "#ff9e4a", 0.8);
  cut(g, S, circle(cx, sunY, 84), "#ffd56e", 0.8);
  cut(g, S, cloud(x + w * 0.2, y + h * 0.2, 52), "#fbe0cc", 0.9);
  cut(g, S, cloud(x + w * 0.8, y + h * 0.31, 40), "#f6cdb8", 0.9);
  cut(g, S, cloud(x + w * 0.63, y + h * 0.12, 30), "#fde8d6", 0.9);
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.63, 50, 0.011, 1, y + h + 10), "#d9705f", 1);
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.7, 40, 0.014, 3, y + h + 10), "#9b4a5e", 1);
  const firs: Path = (gg) => { for (let i = 0; i < 15; i++) { const fx = x + 14 + i * (w / 14.5), r = Math.sin(i * 12.9) * 0.5 + 0.5; fir(fx, y + h * 0.82 - r * 12, 58 + r * 46)(gg); } };
  cut(g, S, firs, "#1f5157", 1);
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.84, 22, 0.017, 5, y + h + 10), "#123a45", 1.2);
  // the book everything pours out of, with its covers flying up in a spiral
  const bx = cx, by = y + h * 0.92;
  cut(g, S, (gg) => { gg.moveTo(bx - 140, by + 14); gg.lineTo(bx + 140, by + 14); gg.lineTo(bx + 128, by - 4); gg.lineTo(bx - 128, by - 4); gg.closePath(); }, "#c0392b", 1);
  cut(g, S, (gg) => {
    gg.moveTo(bx, by + 4); gg.quadraticCurveTo(bx - 50, by - 40, bx - 128, by - 20); gg.lineTo(bx - 124, by + 4); gg.closePath();
    gg.moveTo(bx, by + 4); gg.quadraticCurveTo(bx + 50, by - 40, bx + 128, by - 20); gg.lineTo(bx + 124, by + 4); gg.closePath();
  }, "#fbf1dc", 1);
  const ids = [3, 47, 12, 60, 22, 71, 5, 52, 30, 80, 15, 66, 40, 85];
  const order = ids.map((id, j) => ({ id, j, t: j / (ids.length - 1) })).sort((a, b) => Math.sin(a.t * 5.6) - Math.sin(b.t * 5.6));
  for (const { id, t } of order) {
    const a = t * 5.6, rr = 24 + t * 250;
    coverTile(g, S, atlas, id, bx + Math.cos(a) * rr, by - 70 - t * h * 0.62, 34 + t * 54, Math.sin(a * 1.7) * 0.4);
  }
  g.fillStyle = "#fffaf0";
  const r = rng(5);
  for (let i = 0; i < 10; i++) {
    g.save();
    g.translate(bx + (r() - 0.5) * 420, by - 120 - r() * h * 0.5);
    g.rotate(r() * 3);
    g.shadowColor = "rgba(30,15,40,.35)"; g.shadowBlur = 5 * S; g.shadowOffsetY = 3 * S;
    g.fillRect(-11, -14, 22, 28);
    g.restore();
  }
}

function nightScene(g: G, S: number, atlas: CanvasImageSource | null, x: number, y: number, w: number, h: number) {
  const bands = ["#071232", "#0b1a44", "#102454", "#173064", "#1f3c75", "#284a86", "#325a98", "#3d6aa8"];
  bands.forEach((c, i) => {
    const yy = y + i * h * 0.085;
    g.fillStyle = c;
    g.beginPath(); g.moveTo(x, yy);
    for (let xx = x; xx <= x + w + 1; xx += 8) g.lineTo(xx, yy + Math.sin(xx * 0.011 + i * 2.1) * 5);
    g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
  });
  const r = rng(21);
  g.fillStyle = "#fff6dc";
  for (let i = 0; i < 160; i++) { g.beginPath(); circle(x + r() * w, y + r() * h * 0.7, 0.8 + r() * 2.4)(g); g.fill(); }
  // stars hanging on strings
  for (let i = 0; i < 7; i++) {
    const sx = x + 60 + i * (w - 120) / 6 + (r() - 0.5) * 40, sy = y + 70 + r() * 190;
    g.strokeStyle = "rgba(220,230,255,.55)"; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(sx, y); g.lineTo(sx, sy - 18); g.stroke();
    cut(g, S, star(sx, sy, 22 + r() * 10, 10), "#ffd23f", 0.6);
  }
  const mx = x + w * 0.5, my = y + h * 0.43;
  const ring = Array.from({ length: 12 }, (_, i) => ({ i, a: (i / 12) * Math.PI * 2 + 0.3 }));
  const place = (a: number) => ({ px: mx + Math.cos(a) * 250, py: my + Math.sin(a) * 74 - Math.cos(a) * 20, z: Math.sin(a) });
  for (const { i, a } of ring.filter((q) => Math.sin(q.a) < 0)) { const p = place(a); coverTile(g, S, atlas, i * 3 + 1, p.px, p.py, 48 + p.z * 10, Math.cos(a) * 0.3); }
  const moonFill = g.createRadialGradient(mx - 50, my - 60, 20, mx, my, 160);
  moonFill.addColorStop(0, "#fff8e2");
  moonFill.addColorStop(1, "#e8d8ad");
  cut(g, S, circle(mx, my, 150), moonFill, 1.2);
  for (const [dx, dy, cr] of [[-50, -40, 26], [40, 30, 34], [62, -58, 16], [-30, 70, 18], [-80, 20, 12]]) {
    g.fillStyle = "rgba(190,165,110,.35)";
    g.beginPath(); circle(mx + dx, my + dy, cr)(g); g.fill();
  }
  for (const { i, a } of ring.filter((q) => Math.sin(q.a) >= 0)) { const p = place(a); coverTile(g, S, atlas, i * 3 + 1, p.px, p.py, 52 + p.z * 14, Math.cos(a) * 0.3); }
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.74, 44, 0.012, 2, y + h + 10), "#2f5fa8", 1);
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.745, 30, 0.012, 2, y + h * 0.745 + 4), "#eef4ff", 0.4);
  const firs: Path = (gg) => { for (let i = 0; i < 13; i++) { const fx = x + 20 + i * (w / 12.4), q = Math.sin(i * 7.3) * 0.5 + 0.5; fir(fx, y + h * 0.88 - q * 10, 64 + q * 50)(gg); } };
  cut(g, S, firs, "#0e2347", 1);
  cut(g, S, hills(x - 10, x + w + 10, y + h * 0.9, 18, 0.02, 4, y + h + 10), "#f4f8ff", 1);
  g.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 90; i++) { g.beginPath(); circle(x + r() * w, y + r() * h, 1 + r() * 2.2)(g); g.fill(); }
}

function daySun(g: G, S: number, atlas: CanvasImageSource | null, cx: number, cy: number) {
  cut(g, S, star(cx, cy, 120, 92, 16, 0), "#ffb347", 0.8);
  cut(g, S, circle(cx, cy, 76), "#ffd56e", 0.8);
  // books flying like birds: covers spread open in a V
  const birds = [[-260, -40, 0.9], [-170, 40, 0.7], [170, -70, 1], [255, 30, 0.75], [-90, -120, 0.6], [100, 90, 0.55]];
  birds.forEach(([dx, dy, s], k) => {
    const bx = cx + dx, by = cy + dy, w = 70 * s, hgt = 54 * s, id = 46 + k * 6;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(bx, by);
      g.transform(1, side * -0.38, 0, 1, 0, 0);
      g.shadowColor = "rgba(30,20,40,.35)"; g.shadowBlur = 6 * S; g.shadowOffsetY = 3 * S;
      g.beginPath(); g.rect(side < 0 ? -w : 0, -hgt / 2, w, hgt); g.clip();
      if (atlas) g.drawImage(atlas, (id % 10) * 320 + (side < 0 ? 0 : 160), Math.floor(id / 10) * 400, 160, 400, side < 0 ? -w : 0, -hgt / 2, w, hgt);
      else { g.fillStyle = "#3aa5dc"; g.fillRect(side < 0 ? -w : 0, -hgt / 2, w, hgt); }
      g.restore();
    }
  });
}

export function drawPage(kind: PageKind, width: number, atlas: CanvasImageSource | null) {
  const S = width / PAGE_W, c = makeCanvas(width, Math.round(PAGE_H * S)), g = c.getContext("2d")!;
  g.scale(S, S);
  g.textBaseline = "alphabetic";
  const gutterLeft = kind === "dusk" || kind === "day";
  paperBase(g, gutterLeft, kind.length * 13);
  // generous margins on the gutter side, where the page curls away
  const left = gutterLeft ? 130 : 86, right = gutterLeft ? 86 : 130, cx = (left + PAGE_W - right) / 2, inner = PAGE_W - left - right;

  if (kind === "title") {
    g.strokeStyle = RED; g.lineWidth = 4;
    g.beginPath(); g.roundRect(left - 26, 66, inner + 52, PAGE_H - 132, 14); g.stroke();
    g.strokeStyle = NAVY; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(left - 12, 80, inner + 24, PAGE_H - 160, 8); g.stroke();
    for (const [sx, sy] of [[left - 26, 66], [left + inner + 26, 66], [left - 26, PAGE_H - 66], [left + inner + 26, PAGE_H - 66]]) {
      g.fillStyle = "#f6ead0"; g.beginPath(); circle(sx, sy, 18)(g); g.fill();
      g.fillStyle = RED; g.beginPath(); star(sx, sy, 15, 6, 4, 0)(g); g.fill();
    }
    g.font = `700 22px ${TEXT}`; g.fillStyle = RED;
    spaced(g, "A STORYBOOK ARCHIVE", cx, 160, 8);
    // paper-cut vignette: a little night sky in a disc
    g.save();
    g.beginPath(); circle(cx, 345, 150)(g); g.clip();
    const sky = g.createLinearGradient(0, 195, 0, 495);
    sky.addColorStop(0, "#0b1a44"); sky.addColorStop(1, "#3d6aa8");
    g.fillStyle = sky; g.fillRect(cx - 160, 190, 320, 320);
    const r = rng(4);
    g.fillStyle = "#fff6dc";
    for (let i = 0; i < 40; i++) { g.beginPath(); circle(cx - 150 + r() * 300, 200 + r() * 180, 0.8 + r() * 2)(g); g.fill(); }
    cut(g, S, crescent(cx + 40, 300, 58), "#ffe9a8", 1);
    for (const [dx, dy, s] of [[-80, -60, 16], [-40, 10, 10], [-100, 40, 9], [90, 60, 11]]) cut(g, S, star(cx + dx, 300 + dy, s), "#ffd23f", 0.5);
    cut(g, S, hills(cx - 170, cx + 170, 440, 26, 0.03, 1, 520), "#2f5fa8", 1);
    const t: Path = (gg) => { for (let i = 0; i < 7; i++) fir(cx - 135 + i * 45, 470 + Math.sin(i * 3) * 6, 46 + (i % 3) * 12)(gg); };
    cut(g, S, t, "#0e2347", 1);
    cut(g, S, hills(cx - 170, cx + 170, 478, 12, 0.04, 3, 520), "#eef4ff", 1);
    g.restore();
    g.strokeStyle = NAVY; g.lineWidth = 4; g.beginPath(); circle(cx, 345, 150)(g); g.stroke();
    g.strokeStyle = "#c9b48c"; g.lineWidth = 1.5; g.beginPath(); circle(cx, 345, 163)(g); g.stroke();

    g.font = `136px ${DISPLAY}`; g.fillStyle = NAVY; g.textAlign = "center";
    g.fillText("Book", cx, 640);
    g.fillText("Storage", cx, 770);
    ornament(g, cx, 822, 340);
    g.font = `52px ${DISPLAY}`; g.fillStyle = RED;
    g.fillText("Once upon a December", cx, 905);
    paragraph(g, "On the twenty-fifth of December, eighty-nine picture books were gathered up, photographed and put away for safekeeping. Forty-five were filed after dark and forty-four arrived in daylight. Nobody expected them to stay put, and they didn't.", left + 30, 975, inner - 60, 27, 41, true);
    folio(g, "I", cx);
  }

  if (kind === "dusk") {
    framedPanel(g, left, 96, inner, 800, () => duskScene(g, S, atlas, left, 96, inner, 800));
    heading(g, "Chapter one", "The books get loose", cx, 975, 58);
    paragraph(g, "The moment the cover opened, the books slipped out between the pages and went up like sparks from a bonfire, spinning higher and higher into the dusk.", left + 10, 1090, inner - 20, 26, 39);
    folio(g, "1", cx);
  }

  if (kind === "night") {
    framedPanel(g, left, 96, inner, 800, () => nightScene(g, S, atlas, left, 96, inner, 800));
    heading(g, "Chapter two", "Round the moon", cx, 975, 58);
    paragraph(g, "By nightfall they had found the paper moon. They circled it in two slow rings, and the stars came down on their strings to watch.", left + 10, 1090, inner - 20, 26, 39);
    folio(g, "2", cx);
  }

  if (kind === "day") {
    heading(g, "Chapter three", "The day shelf", cx, 140, 84);
    g.save();
    g.beginPath(); g.roundRect(left, 270, inner, 360, 180); g.clip();
    const sky = g.createLinearGradient(0, 270, 0, 630);
    sky.addColorStop(0, "#3aa5dc"); sky.addColorStop(1, "#dff4f0");
    g.fillStyle = sky; g.fillRect(left, 270, inner, 360);
    cut(g, S, cloud(left + 130, 360, 34), "#ffffff", 0.7);
    cut(g, S, cloud(left + inner - 120, 330, 28), "#ffffff", 0.7);
    cut(g, S, hills(left - 10, left + inner + 10, 590, 30, 0.016, 2, 640), "#a9d9a0", 1);
    cut(g, S, hills(left - 10, left + inner + 10, 612, 18, 0.022, 5, 640), "#3d9a5c", 1);
    daySun(g, S, atlas, cx, 445);
    g.restore();
    g.strokeStyle = NAVY; g.lineWidth = 3; g.beginPath(); g.roundRect(left, 270, inner, 360, 180); g.stroke();
    const end = paragraph(g, "When the sun came up, the day books took their turn. They spread their covers like wings and flew out over the paper hills in a long, untidy flock, flapping and turning in the warm air. Some were about animals, some were about counting, and one was about a little cardboard box. All of them, it turned out, could fly.", left + 10, 712, inner - 20, 27, 41, true);
    ornament(g, cx, end + 18, 260);
    g.font = `40px ${DISPLAY}`; g.fillStyle = RED; g.textAlign = "center";
    g.fillText("Every one of them", cx, end + 92);
    g.fillText("can be caught.", cx, end + 142);
    folio(g, "3", cx);
  }

  overlayGrain(g, 0.3);
  return c;
}

/* ----------------------------------------------------------------- cover */
type Paint = "color" | "bump" | "rm";

/** The foil-stamped design. Drawn three times: in gold, as a height map, and as a roughness/metal mask. */
function foil(g: G, paint: Paint, fill: string | CanvasGradient) {
  const W = 1000, H = Math.round(1000 * COVER_RATIO), cx = 520, frame = 74;
  g.fillStyle = fill;
  g.strokeStyle = fill;
  g.lineWidth = 7;
  g.beginPath(); g.roundRect(frame, frame, W - frame * 2, H - frame * 2, 18); g.stroke();
  g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(frame + 18, frame + 18, W - frame * 2 - 36, H - frame * 2 - 36, 10); g.stroke();
  for (const [sx, sy] of [[frame + 18, frame + 18], [W - frame - 18, frame + 18], [frame + 18, H - frame - 18], [W - frame - 18, H - frame - 18]]) {
    g.beginPath(); star(sx, sy, 30, 9, 4, 0)(g); g.fill();
    g.beginPath(); circle(sx, sy, 44)(g); g.lineWidth = 2.5; g.stroke();
  }
  // medallion with a crescent moon and stars
  g.lineWidth = 6;
  g.beginPath(); g.ellipse(cx, 520, 250, 250, 0, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2;
  g.beginPath(); g.ellipse(cx, 520, 228, 228, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); crescent(cx + 30, 500, 120)(g); g.fill();
  for (const [dx, dy, s] of [[-140, -70, 26], [-90, 40, 16], [-160, 80, 14], [120, 110, 20], [60, -150, 14], [-40, -160, 12]]) {
    g.beginPath(); star(cx + dx, 520 + dy, s)(g); g.fill();
  }
  g.font = `150px ${DISPLAY}`;
  g.textAlign = "center";
  g.fillText("Book", cx, 950);
  g.fillText("Storage", cx, 1100);
  g.font = `700 30px ${TEXT}`;
  spaced(g, "EIGHTY-NINE PICTURE BOOKS", cx, 1190, 9);
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx - 170, 1230); g.lineTo(cx - 24, 1230); g.moveTo(cx + 24, 1230); g.lineTo(cx + 170, 1230); g.stroke();
  g.beginPath(); star(cx, 1230, 13, 5, 4, 0)(g); g.fill();
  void paint;
}

export function drawCover(width: number) {
  const S = width / 1000, H = Math.round(1000 * COVER_RATIO), h = Math.round(H * S);
  const make = () => { const c = makeCanvas(width, h), g = c.getContext("2d")!; g.scale(S, S); return { c, g }; };

  // colour: red book cloth, a debossed joint near the spine, gold foil
  const col = make();
  {
    const g = col.g, base = g.createRadialGradient(560, H * 0.45, 100, 520, H * 0.5, 900);
    base.addColorStop(0, "#b13524");
    base.addColorStop(1, "#7a1f14");
    g.fillStyle = base; g.fillRect(0, 0, 1000, H);
    for (let y = 0; y < H; y += 3) { g.fillStyle = y % 6 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)"; g.fillRect(0, y, 1000, 1.4); }
    for (let x = 0; x < 1000; x += 3) { g.fillStyle = x % 6 ? "rgba(0,0,0,.04)" : "rgba(255,255,255,.03)"; g.fillRect(x, 0, 1.4, H); }
    g.fillStyle = "rgba(40,6,4,.35)"; g.fillRect(34, 0, 7, H);
    const gold = g.createLinearGradient(0, 0, 1000, H);
    [["#8a5a12", 0], ["#f6d47c", 0.22], ["#c8901e", 0.45], ["#ffeaa8", 0.62], ["#b37a17", 0.82], ["#f3cf73", 1]].forEach(([c, t]) => gold.addColorStop(t as number, c as string));
    g.save();
    g.shadowColor = "rgba(30,4,2,.55)"; g.shadowBlur = 3 * S; g.shadowOffsetY = 1.5 * S;
    foil(g, "color", gold);
    g.restore();
    overlayGrain(g, 0.28);
  }
  // height: cloth weave bumps, foil pressed in
  const bump = make();
  {
    const g = bump.g;
    g.fillStyle = "#808080"; g.fillRect(0, 0, 1000, H);
    for (let y = 0; y < H; y += 3) { g.fillStyle = y % 6 ? "#8c8c8c" : "#727272"; g.fillRect(0, y, 1000, 1.4); }
    for (let x = 0; x < 1000; x += 3) { g.fillStyle = x % 6 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.08)"; g.fillRect(x, 0, 1.4, H); }
    g.fillStyle = "#4a4a4a"; g.fillRect(34, 0, 7, H);
    g.save();
    g.shadowColor = "#3a3a3a"; g.shadowBlur = 2.5 * S;
    foil(g, "bump", "#3a3a3a");
    g.restore();
  }
  // roughness in green, metalness in blue
  const rm = make();
  {
    const g = rm.g;
    g.fillStyle = "rgb(0,226,0)"; g.fillRect(0, 0, 1000, H);
    foil(g, "rm", "rgb(0,72,255)");
  }
  return { color: col.c, bump: bump.c, rm: rm.c };
}

/** Navy storybook endpapers with little gold stars, moons and books. Tiles seamlessly. */
export function drawEndpaper(size: number) {
  const c = makeCanvas(size, size), g = c.getContext("2d")!, S = size / 512;
  g.scale(S, S);
  g.fillStyle = "#1b3c66"; g.fillRect(0, 0, 512, 512);
  const motif = (k: number, x: number, y: number) => {
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      g.save(); g.translate(x + ox, y + oy);
      if (k === 0) { g.fillStyle = "#e9b949"; g.beginPath(); star(0, 0, 18, 7.5)(g); g.fill(); }
      else if (k === 1) { g.fillStyle = "#f3e6c8"; g.beginPath(); crescent(0, 0, 16)(g); g.fill(); }
      else if (k === 2) {
        g.fillStyle = "#e9b949";
        g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(-8, -6, -20, -2); g.lineTo(-20, 8); g.quadraticCurveTo(-8, 6, 0, 14); g.quadraticCurveTo(8, 6, 20, 8); g.lineTo(20, -2); g.quadraticCurveTo(8, -6, 0, 6); g.fill();
      } else { g.fillStyle = "rgba(243,230,200,.7)"; g.beginPath(); circle(0, 0, 3.5)(g); g.fill(); }
      g.restore();
    }
  };
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    motif((row * 3 + col) % 4, col * 64 + (row % 2 ? 32 : 0) + 16, row * 64 + 24);
  }
  overlayGrain(g, 0.35);
  return c;
}

/** Tileable red book cloth for the spine, board edges and back cover. */
export function drawCloth(size: number) {
  const c = makeCanvas(size, size), g = c.getContext("2d")!;
  g.fillStyle = "#93281a"; g.fillRect(0, 0, size, size);
  const step = Math.max(2, Math.round(size / 170));
  for (let y = 0; y < size; y += step) { g.fillStyle = (y / step) % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.07)"; g.fillRect(0, y, size, step * 0.5); }
  for (let x = 0; x < size; x += step) { g.fillStyle = (x / step) % 2 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.04)"; g.fillRect(x, 0, step * 0.5, size); }
  overlayGrain(g, 0.3);
  return c;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
