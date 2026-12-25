"use client";

import { useEffect, useRef } from "react";

// Tiny, live cast-metal stars around the title. Orthographic facets have their
// own normals and catch light as they rotate, even on a software-only browser.
const outline = Array.from({ length: 32 }, (_, i) => {
  const theta = Math.PI * i / 16;
  return [Math.cos(theta) ** 3, 1.28 * Math.sin(theta) ** 3];
});
const ornaments = [
  [-.403, -.012, .019, 0.8], [-.455, .007, .009, 3.7], [-.372, -.044, .006, 4.8],
  [.403, -.012, .019, 2.6], [.455, .007, .009, 0.6], [.372, -.044, .006, 1.8],
];

function castStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, roll: number, light: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.rotate(roll);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.65);
  halo.addColorStop(0, "#ffed9eac");
  halo.addColorStop(.29, "#ffb02e4d");
  halo.addColorStop(1, "#ff911000");
  ctx.fillStyle = halo;
  ctx.fillRect(-2.7, -2.7, 5.4, 5.4);
  const ca = Math.cos(turn), sa = Math.sin(turn), depth = .29;
  // A slightly extruded rim under the domed, four-point star.
  ctx.beginPath();
  for (const [vx, vy] of outline) ctx.lineTo(vx * ca, vy + .085);
  ctx.closePath(); ctx.fillStyle = "#cc771b"; ctx.fill();
  for (let i = 0; i < outline.length; i++) {
    const [x0, y0] = outline[i], [x1, y1] = outline[(i + 1) % outline.length];
    const u = (y1-y0)*depth, v = (x0-x1)*depth, w = x0*y1-y0*x1;
    const nx = u*ca+w*sa, nz = w*ca-u*sa;
    const dot = ((-.6 + light*.4)*nx - .57*v + .64*nz) / Math.hypot(u,v,w);
    const intensity = Math.max(0, Math.min(1, dot*.76+.26));
    ctx.beginPath();
    ctx.moveTo(depth*sa, 0); ctx.lineTo(x0*ca,y0); ctx.lineTo(x1*ca,y1); ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = `rgb(255,${152+98*intensity},${24+178*intensity**2})`;
    ctx.lineWidth = .045; ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export default function SplashScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!node || !ctx) return;
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.max(1, Math.round(node.offsetWidth * scale));
      node.height = Math.max(1, Math.round(node.offsetHeight * scale));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    let px = 0, py = 0, tilt = 0, pitch = 0, frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX / innerWidth - .5;
      py = e.clientY / innerHeight - .5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const start = performance.now();
    let previous = -Infinity;
    function draw(now: number) {
      if (!node || !ctx) return;
      frame = requestAnimationFrame(draw);
      if (now - previous < 31) return;
      previous = now;
      const t = (now - start) / 1000;
      const w = node.width, h = node.height;
      tilt += (px - tilt) * .09;
      pitch += (py - pitch) * .09;
      ctx.clearRect(0, 0, w, h);
      for (const [sx, sy, scale, seed] of ornaments) {
        const phase = seed + t*2.62;
        const r = scale*w*(1 + .1*Math.sin(phase));
        castStar(ctx, (.5+sx)*w + r*.57*tilt, h/2 + sy*w + r*(.22*Math.cos(phase)+.65*pitch), r,
          .46*Math.sin(phase)+.75*tilt, .17*Math.cos(phase*.9), Math.sin(t*3.21+seed));
      }
    }
    draw(start);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div className="film-heading" aria-hidden="true">
      <div className="film-emblem">
        <div className="film-letters" />
        <div className="film-sheen" />
        <canvas className="film-ornaments" ref={canvas} />
      </div>
    </div>
  );
}
