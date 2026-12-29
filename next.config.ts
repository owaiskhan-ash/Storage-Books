import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";

export default function config(phase: string): NextConfig {
  // A code-only export can lose public/ and all the original JPEGs. Check before
  // Next snapshots its static files, never from an API handler or at runtime.
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    execFileSync(process.execPath, ["scripts/verify-library.mjs", "--repair"], { stdio: "inherit" });
    if (["book-storage.js", "book-storage.css", "book.svg", "credits.txt"].some(f => !existsSync(`web/${f}`))) {
      execFileSync(process.execPath, ["scripts/package-website.mjs", "--web-only"], { stdio: "inherit" });
    }
  }
  return {
    poweredByHeader: false,
    // The day and night download endpoints read their folders at request time;
    // without this, serverless tracing would leave them out of the bundle.
    outputFileTracingIncludes: {
      "/api/download/28th-december-day": ["28th december Day/**/*"],
      "/api/download/28th-december-night": ["28th december Night/**/*"],
      "/api/download/29th-december-day": ["29th december day/**/*"],
      "/api/download/30th-december-night": ["30th december Night/**/*"],
    },
    env: {
      NEXT_PUBLIC_BOOK_FILM: ["wide", "portrait"].every(file => existsSync(`public/splash/${file}.mp4`)) ? "on" : "off",
    },
    async rewrites() { return [{ source: "/index.html", destination: "/" }]; },
    async headers() {
      return [{
        source: "/downloads/:file",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      }];
    },
  };
}
