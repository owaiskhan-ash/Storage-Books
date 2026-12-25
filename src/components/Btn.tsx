"use client";
import {
  type ComponentPropsWithoutRef, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref,
} from "react";

const cx = (...v: (string | false | undefined)[]) => v.filter(Boolean).join(" ");

export type IconName =
  | "book" | "code" | "shuffle" | "cube" | "moon" | "sun" | "grid" | "download" | "heart" | "pause" | "replay" | "play" | "close" | "left" | "right" | "down";

export function Icon({ name, filled }: { name: IconName; filled?: boolean }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {name === "book" && <path d="M12 6.3C8.7 4.1 5.6 4 2 4.8v14c3.4-.9 6.9-.6 10 1.4 3.1-2 6.6-2.3 10-1.4v-14c-3.6-.8-6.7-.7-10 1.5Zm0 0v13.9" />}
      {name === "code" && <path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16" />}
      {name === "shuffle" && <path d="M3 6h2c4 0 8 12 12 12h4m-3-3 3 3-3 3M3 18h2c1.5 0 2.8-1.5 4.2-3.5m5.2-7C15.3 6.5 16.2 6 17 6h4m-3-3 3 3-3 3" />}
      {name === "cube" && <path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10" />}
      {name === "moon" && <path d="M20.200 14.700A7.800 7.800 0 0 1 9.300 3.800a8.200 8.200 0 1 0 10.900 10.900Z" />}
      {name === "sun" && (<><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2.300M12 19.200v2.300M4.900 4.900l1.600 1.600M17.500 17.500l1.600 1.600M2.500 12h2.300M19.200 12h2.300M4.900 19.100l1.600-1.600M17.500 6.500l1.600-1.600" /></>)}
      {name === "grid" && (<><rect x="3.500" y="3.500" width="7" height="7" rx="1.600" /><rect x="13.500" y="3.500" width="7" height="7" rx="1.600" /><rect x="3.500" y="13.500" width="7" height="7" rx="1.600" /><rect x="13.500" y="13.500" width="7" height="7" rx="1.600" /></>)}
      {name === "download" && <path d="M12 3v12m-4.400-4 4.400 4.400 4.400-4.400M5 17v3.500h14V17" />}
      {name === "heart" && <path d="M12 20.300C5 15.600 3 12.400 3 9a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.400-2 6.600-9 11.300Z" />}
      {name === "pause" && (<><rect x="6.600" y="4.500" width="4" height="15" rx="1.300" fill="currentColor" stroke="none" /><rect x="13.400" y="4.500" width="4" height="15" rx="1.300" fill="currentColor" stroke="none" /></>)}
      {name === "replay" && <path d="M4 9a8.25 8.25 0 1 1 .65 7.65M4 3.8V9h5.2" />}
      {name === "play" && <path d="M8 5.200 19 12 8 18.800Z" fill="currentColor" stroke="none" />}
      {name === "close" && <path d="M6.500 6.500l11 11M17.500 6.500l-11 11" />}
      {name === "left" && <path d="M20 12H5m6-6-6 6 6 6" />}
      {name === "right" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "down" && <path d="M12 4v14m-6-6 6 6 6-6" />}
    </svg>
  );
}

/** Pointer tracking: the key leans towards the cursor and is pulled a few pixels after it. */
function tiltKey(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
  el.style.setProperty("--tx", `${(x * 9).toFixed(2)}px`);
  el.style.setProperty("--ty", `${(y * 5).toFixed(2)}px`);
  el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
}

function resetKey(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  for (const k of ["--ry", "--rx", "--tx", "--ty", "--mx", "--my"]) el.style.removeProperty(k);
}

type Variant = "primary" | "plate" | "ghost";
type Size = "sm" | "md" | "lg";
type Shared = { variant?: Variant; size?: Size; className?: string; children: ReactNode; pressed?: boolean };

/** The four surfaces every key needs: a base, the extruded lip, the face and a label that floats above it. */
function Key({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="b3-back" aria-hidden="true" />
      <span className="b3-edge" aria-hidden="true" />
      <span className="b3-face" aria-hidden="true" />
      <span className="b3-label">{children}</span>
    </>
  );
}

export function Btn({ variant = "primary", size = "md", className, children, pressed, ref, onPointerMove, onPointerLeave, ...rest }:
  Shared & { ref?: Ref<HTMLButtonElement> } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">) {
  return (
    <span className={cx("b3w", className)}>
      <button {...rest} ref={ref} type={rest.type ?? "button"} className={cx("b3", variant, size)}
        aria-pressed={pressed}
        onPointerMove={(e) => { tiltKey(e); onPointerMove?.(e); }}
        onPointerLeave={(e) => { resetKey(e); onPointerLeave?.(e); }}>
        <Key>{children}</Key>
      </button>
    </span>
  );
}

export function BtnLink({ variant = "primary", size = "md", className, children, onPointerMove, onPointerLeave, ...rest }:
  Shared & Omit<ComponentPropsWithoutRef<"a">, "children" | "className">) {
  return (
    <span className={cx("b3w", className)}>
      <a {...rest} className={cx("b3", variant, size)}
        onPointerMove={(e) => { tiltKey(e); onPointerMove?.(e); }}
        onPointerLeave={(e) => { resetKey(e); onPointerLeave?.(e); }}>
        <Key>{children}</Key>
      </a>
    </span>
  );
}
