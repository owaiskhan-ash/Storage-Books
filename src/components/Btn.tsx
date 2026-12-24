"use client";
import {
  useRef, type ComponentPropsWithoutRef, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref,
} from "react";

const cx = (...v: (string | false | undefined)[]) => v.filter(Boolean).join(" ");

export type IconName =
  | "moon" | "sun" | "grid" | "download" | "heart" | "pause" | "play" | "close" | "left" | "right" | "down";

export function Icon({ name, filled }: { name: IconName; filled?: boolean }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {name === "moon" && <path d="M20.200 14.700A7.800 7.800 0 0 1 9.300 3.800a8.200 8.200 0 1 0 10.900 10.900Z" />}
      {name === "sun" && (<><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2.300M12 19.200v2.300M4.900 4.900l1.600 1.600M17.500 17.500l1.600 1.600M2.500 12h2.300M19.200 12h2.300M4.900 19.100l1.600-1.600M17.500 6.500l1.600-1.600" /></>)}
      {name === "grid" && (<><rect x="3.500" y="3.500" width="7" height="7" rx="1.600" /><rect x="13.500" y="3.500" width="7" height="7" rx="1.600" /><rect x="3.500" y="13.500" width="7" height="7" rx="1.600" /><rect x="13.500" y="13.500" width="7" height="7" rx="1.600" /></>)}
      {name === "download" && <path d="M12 3v12m-4.400-4 4.400 4.400 4.400-4.400M5 17v3.500h14V17" />}
      {name === "heart" && <path d="M12 20.300C5 15.600 3 12.400 3 9a4.700 4.700 0 0 1 9-2 4.700 4.700 0 0 1 9 2c0 3.400-2 6.600-9 11.300Z" />}
      {name === "pause" && (<><rect x="6.600" y="4.500" width="4" height="15" rx="1.300" fill="currentColor" stroke="none" /><rect x="13.400" y="4.500" width="4" height="15" rx="1.300" fill="currentColor" stroke="none" /></>)}
      {name === "play" && <path d="M8 5.200 19 12 8 18.800Z" fill="currentColor" stroke="none" />}
      {name === "close" && <path d="M6.500 6.500l11 11M17.500 6.500l-11 11" />}
      {name === "left" && <path d="M20 12H5m6-6-6 6 6 6" />}
      {name === "right" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "down" && <path d="M12 4v14m-6-6 6 6 6-6" />}
    </svg>
  );
}

/** Pointer tracking: the key leans towards the cursor and is pulled a few pixels after it. */
function useKey3d<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const onPointerMove = (e: ReactPointerEvent<T>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
    el.style.setProperty("--tx", `${(x * 9).toFixed(2)}px`);
    el.style.setProperty("--ty", `${(y * 5).toFixed(2)}px`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    for (const k of ["--ry", "--rx", "--tx", "--ty", "--mx", "--my"]) el.style.removeProperty(k);
  };
  return { ref, onPointerMove, onPointerLeave: reset };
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

export function Btn({ variant = "primary", size = "md", className, children, pressed, ref, ...rest }:
  Shared & { ref?: Ref<HTMLButtonElement> } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">) {
  const k = useKey3d<HTMLButtonElement>();
  const attach = (el: HTMLButtonElement | null) => {
    k.ref.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as { current: HTMLButtonElement | null }).current = el;
  };
  return (
    <span className={cx("b3w", className)}>
      <button {...rest} ref={attach} type={rest.type ?? "button"} className={cx("b3", variant, size)}
        aria-pressed={pressed} onPointerMove={k.onPointerMove} onPointerLeave={k.onPointerLeave}>
        <Key>{children}</Key>
      </button>
    </span>
  );
}

export function BtnLink({ variant = "primary", size = "md", className, children, ...rest }:
  Shared & Omit<ComponentPropsWithoutRef<"a">, "children" | "className">) {
  const k = useKey3d<HTMLAnchorElement>();
  return (
    <span className={cx("b3w", className)}>
      <a {...rest} ref={k.ref} className={cx("b3", variant, size)}
        onPointerMove={k.onPointerMove} onPointerLeave={k.onPointerLeave}>
        <Key>{children}</Key>
      </a>
    </span>
  );
}
