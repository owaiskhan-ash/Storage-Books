import { readdirSync } from "node:fs";
import type { NextConfig } from "next";

const RESERVED = new Set([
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

function getBookFolderGlobs(): string[] {
  return readdirSync(process.cwd(), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && !RESERVED.has(entry.name.toLowerCase()))
    .map((entry) => `${entry.name}/**/*`);
}

export default function config(): NextConfig {
  const folderGlobs = getBookFolderGlobs();
  return {
    poweredByHeader: false,
    outputFileTracingIncludes: {
      "/": folderGlobs,
      "/api/tree": folderGlobs,
      "/api/file/[...path]": folderGlobs,
      "/api/download/28th-december-day": ["28th december Day/**/*"],
      "/api/download/28th-december-night": ["28th december Night/**/*"],
      "/api/download/29th-december-day": ["29th december day/**/*"],
      "/api/download/30th-december-day": ["30th december Day/**/*"],
      "/api/download/30th-december-night": ["30th december Night/**/*"],
    },
    async rewrites() {
      return [{ source: "/index.html", destination: "/" }];
    },
  };
}
