import { readdir, stat } from "node:fs/promises";
import path from "node:path";

export interface TreeBlob {
  path: string;
  type: "blob";
  size: number;
}

const RESERVED_DIRECTORIES = new Set([
  "site",
  "scripts",
  "tests",
  "test",
  "frontend",
  "node_modules",
  "dist",
  "build",
  "out",
  "src",
  "public",
  "web",
  "film",
  "original-repo",
  "storage-books-github",
]);

export function isReservedFolder(name: string): boolean {
  return name.startsWith(".") || RESERVED_DIRECTORIES.has(name.toLowerCase());
}

export async function getFolderTree(root = process.cwd()): Promise<TreeBlob[]> {
  const tree: TreeBlob[] = [];

  async function walk(relative: string) {
    const dir = path.join(/*turbopackIgnore: true*/ root, relative);
    const entries = await readdir(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
    for (const entry of entries) {
      const relPath = relative ? `${relative}/${entry.name}` : entry.name;
      if (!relative && (!entry.isDirectory() || isReservedFolder(entry.name))) {
        continue;
      }
      if (entry.isDirectory()) {
        if (!entry.name.startsWith(".")) {
          await walk(relPath);
        }
      } else if (entry.isFile()) {
        const info = await stat(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ root, relPath));
        tree.push({ path: relPath, type: "blob", size: info.size });
      }
    }
  }

  await walk("");
  tree.sort((a, b) => a.path.localeCompare(b.path, "en"));
  return tree;
}
