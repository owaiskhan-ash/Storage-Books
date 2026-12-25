import type { Book } from "./types";

// Next uses /library. The standalone HTML entry runs under any folder, including
// file://. Its compact distribution groups the same bytes into classic scripts:
// these don't need fetch, CORS, a service worker, a CDN or a running server.
type Files = { cover: string; original: string };
type PackedLibrary = {
  atlas: string;
  thumbs: Record<string, string>;
  group: Record<string, number>;
  files: Record<string, Files>;
};

declare global {
  interface Window { bookStorageMedia?: PackedLibrary }
}
let base = "/library/";
let packed: PackedLibrary | undefined;
const requests = new Map<number, Promise<void>>();

export function configureStandaloneAssets() {
  base = "./public/library/";
  packed = window.bookStorageMedia;
}

export const atlasUrl = () => packed?.atlas ?? `${base}atlas.webp`;
export const thumbUrl = (b: Book) => packed?.thumbs[b.id] ?? `${base}thumbs/${b.id}.webp`;
export const coverUrl = (b: Book) => packed ? packed.files[b.id]?.cover ?? thumbUrl(b) : `${base}covers/${b.id}.webp`;
export const originalUrl = (b: Book) => packed ? packed.files[b.id]?.original : `${base}${b.batch}/${encodeURIComponent(b.file)}`;
export const needsFiles = (b: Book) => Boolean(packed && !packed.files[b.id]);

export async function prepareFiles(book: Book) {
  if (!packed || packed.files[book.id]) return;
  const index = packed.group[book.id];
  if (!Number.isInteger(index)) throw new Error("Missing media pack entry");
  if (!requests.has(index)) {
    const request = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `./web/media-${index}.js`;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => { script.remove(); reject(new Error(`Missing media pack ${index}`)); };
      document.head.appendChild(script);
    });
    requests.set(index, request);
  }
  try {
    await requests.get(index);
    if (!packed.files[book.id]) throw new Error(`Incomplete media pack ${index}`);
  } finally {
    requests.delete(index);
  }
}

export async function originalBytes(book: Book) {
  await prepareFiles(book);
  const url = originalUrl(book);
  if (!url) throw new Error(`Original missing: ${book.title}`);
  if (packed) {
    const raw = atob(url.slice(url.indexOf(",") + 1));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${book.title} (${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
}

/** Only the matching camera layout is fetched. All frame plates are local CSS,
 * including in a text-only copy where the two rendered clips are unavailable. */
export function openingUrl(portrait: boolean) {
  if (process.env.NEXT_PUBLIC_BOOK_FILM === "off") return null;
  const prefix = packed ? "./web/" : base.startsWith(".") ? "./public/splash/" : "/splash/";
  return `${prefix}${portrait ? "portrait" : "wide"}.mp4`;
}
