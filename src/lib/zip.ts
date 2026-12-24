import { originalUrl, type Book } from "./types";

/** Bundle untouched originals, one folder per batch. JPEGs are already compressed, so they are stored as they are. */
export async function downloadZip(books: Book[], name: string, onProgress: (done: number, total: number) => void) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let next = 0, done = 0;
  const worker = async () => {
    while (next < books.length) {
      const b = books[next++];
      const res = await fetch(originalUrl(b));
      if (!res.ok) throw new Error(`Could not fetch ${b.title} (${res.status})`);
      zip.file(`25 December ${b.batch}/${b.file}`, await res.arrayBuffer());
      onProgress(++done, books.length);
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  const url = URL.createObjectURL(await zip.generateAsync({ type: "blob", compression: "STORE" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.zip`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
