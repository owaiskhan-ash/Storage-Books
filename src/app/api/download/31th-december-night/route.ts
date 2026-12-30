import { join } from "node:path";
import { readdir, readFile } from "node:fs/promises";
import JSZip from "jszip";

export const dynamic = "force-dynamic";

// The only folder this endpoint is allowed to read. Never build a path from
// user input — the name is whitelisted here so the download can't be aimed at
// the source tree, environment or database.
const FOLDER_NAME = "31th december Night";
const DOWNLOAD_NAME = "31th-december-night";

export async function GET() {
  const folder = join(process.cwd(), FOLDER_NAME);
  let entries;
  try {
    entries = await readdir(folder, { withFileTypes: true });
  } catch {
    return new Response("Folder not found", { status: 404 });
  }

  const zip = new JSZip();
  const dir = zip.folder(FOLDER_NAME)!;
  const names = entries.filter((e) => e.isFile()).map((e) => e.name).sort();
  for (const name of names) {
    dir.file(name, await readFile(join(folder, name)));
  }

  const buffer = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${DOWNLOAD_NAME}.zip"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
