import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { isReservedFolder } from "@/lib/folders";

export const dynamic = "force-dynamic";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length < 2) {
    return new Response("Not found", { status: 404 });
  }
  if (segments.some((seg) => !seg || seg === "." || seg === ".." || seg.includes("/") || seg.includes("\\"))) {
    return new Response("Invalid path", { status: 400 });
  }

  const topFolder = segments[0];
  if (isReservedFolder(topFolder)) {
    return new Response("Forbidden", { status: 403 });
  }

  const root = path.resolve(/*turbopackIgnore: true*/ process.cwd());
  const target = path.resolve(/*turbopackIgnore: true*/ root, ...segments);
  if (!target.startsWith(root + path.sep)) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const info = await stat(target);
    if (!info.isFile()) {
      return new Response("Not found", { status: 404 });
    }
    const bytes = await readFile(target);
    const ext = path.extname(target).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
