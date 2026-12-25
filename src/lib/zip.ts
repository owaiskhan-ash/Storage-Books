import { originalBytes } from "./media";
import type { Book } from "./types";

/** Bundle untouched, verified JPEGs. Don't silently zip a 404 HTML response. */
export async function downloadZip(books: Book[], name: string, onProgress: (done: number, total: number) => void) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let next = 0, done = 0, failed = false;
  const worker = async () => {
    while (next < books.length && !failed) {
      const b = books[next++];
      try {
        const bytes = await originalBytes(b);
        if (bytes.length !== b.bytes || bytes[0] !== 255 || bytes[1] !== 216) throw new Error(`Invalid JPEG: ${b.title}`);
        if (failed) return;
        zip.file(`25 December ${b.batch}/${b.file}`, bytes);
        onProgress(++done, books.length);
      } catch (e) {
        failed = true;
        throw e;
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  const url = URL.createObjectURL(await zip.generateAsync({ type: "blob", compression: "STORE", streamFiles: true }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
