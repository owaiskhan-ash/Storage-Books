// The 3D library shows the 25 December books that ship inside the app. The
// dated "26th december Day" style folders are committed to the repository but
// are not part of the bundled catalogue, so the page offers the newest one as a
// single ZIP. Reading the Git tree keeps that working for every future batch
// without a rebuild.
export const REPOSITORY = "owaiskhan-ash/Storage-Books";
export const BRANCH = "main";

const LEGACY_YEAR = 2026;
const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
  apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10,
  october: 10, nov: 11, november: 11, dec: 12, december: 12,
};
const MONTH_PATTERN = "(?:january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)";
const DAY_FIRST = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s._-]+(${MONTH_PATTERN})\\b`, "i");
const MONTH_FIRST = new RegExp(`\\b(${MONTH_PATTERN})[\\s._-]+(\\d{1,2})(?:st|nd|rd|th)?\\b`, "i");
const IMAGE_EXTENSION = /\.(?:avif|bmp|gif|heic|heif|jpe?g|png|svg|tiff?|webp)$/i;
const RESERVED = new Set(["site", "scripts", "tests", "test", "frontend", "node_modules", "dist", "build", "public", "src", "web", "original-repo"]);

type TreeEntry = { type?: string; path?: string; size?: number };
export type FolderFile = { path: string; relativePath: string; size: number; image: boolean };
export type DatedFolder = {
  name: string;
  label: string;
  fullLabel: string;
  files: FolderFile[];
  images: number;
  bytes: number;
  timestamp: number;
};

function validDate(year: number, month: number, day: number) {
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { year, month, day, timestamp };
}

/** Parse the readable date in a folder name ("26th december Day"). */
export function parseFolderDate(name: string) {
  if (typeof name !== "string") return null;
  const iso = name.match(/(?:^|[^\d])((?:19|20)\d{2})[-_./](\d{1,2})[-_./](\d{1,2})(?!\d)/);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const numeric = name.match(/(?:^|[^\d])(\d{1,2})[-_./](\d{1,2})[-_./]((?:19|20)\d{2})(?!\d)/);
  if (numeric) return validDate(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));
  const dayFirst = name.match(DAY_FIRST);
  const monthFirst = name.match(MONTH_FIRST);
  if (!dayFirst && !monthFirst) return null;
  const yearMatch = name.match(/\b(?:19|20)\d{2}\b/);
  const year = yearMatch ? Number(yearMatch[0]) : LEGACY_YEAR;
  const month = MONTHS[(dayFirst ? dayFirst[2] : monthFirst![1]).toLowerCase()];
  const day = Number(dayFirst ? dayFirst[1] : monthFirst![2]);
  return validDate(year, month, day);
}

export function encodePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

/** Group a flat Git tree into dated top-level folders, newest first. */
export function datedFolders(tree: TreeEntry[]): DatedFolder[] {
  const groups = new Map<string, { date: NonNullable<ReturnType<typeof parseFolderDate>>; files: FolderFile[] }>();
  for (const item of tree) {
    if (item?.type !== "blob" || typeof item.path !== "string") continue;
    const slash = item.path.indexOf("/");
    if (slash < 1) continue;
    const name = item.path.slice(0, slash);
    if (name.startsWith(".") || RESERVED.has(name.toLowerCase())) continue;
    const relativePath = item.path.slice(slash + 1);
    if (!relativePath || relativePath.split("/").some(part => part === "." || part === "..")) continue;
    let group = groups.get(name);
    if (!group) {
      const date = parseFolderDate(name);
      if (!date) continue;
      group = { date, files: [] };
      groups.set(name, group);
    }
    group.files.push({
      path: item.path,
      relativePath,
      size: Number.isFinite(item.size) && item.size! >= 0 ? item.size! : 0,
      image: IMAGE_EXTENSION.test(relativePath),
    });
  }

  return [...groups.entries()].map(([name, { date, files }]) => {
    files.sort((a, b) => a.relativePath.localeCompare(b.relativePath, "en", { numeric: true }));
    const month = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(new Date(date.timestamp));
    return {
      name,
      label: `${date.day} ${month}`,
      fullLabel: `${date.day} ${month} ${date.year}`,
      files,
      images: files.filter(file => file.image).length,
      bytes: files.reduce((sum, file) => sum + file.size, 0),
      timestamp: date.timestamp,
    };
  }).sort((a, b) => b.timestamp - a.timestamp);
}

let pending: Promise<DatedFolder | null> | undefined;
const CACHE_KEY = "book-storage.latest-folder";
const CACHE_MS = 5 * 60 * 1000;

function cached(): DatedFolder | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { at: number; folder: DatedFolder | null };
    return Date.now() - saved.at < CACHE_MS ? saved.folder : null;
  } catch { return null; }
}

function remember(folder: DatedFolder | null) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), folder })); } catch { /* Private mode still works. */ }
}

/** One tree request per page load (cached for a few minutes); failures stay quiet. */
export function fetchLatestFolder(): Promise<DatedFolder | null> {
  if (!pending) {
    const saved = cached();
    if (saved) pending = Promise.resolve(saved);
    else {
      const url = `https://api.github.com/repos/${REPOSITORY}/git/trees/${encodeURIComponent(BRANCH)}?recursive=1`;
      pending = fetch(url, { headers: { Accept: "application/vnd.github+json" } })
        .then(response => (response.ok ? response.json() : null))
        .then((data: { tree?: TreeEntry[] } | null) => {
          const folder = datedFolders(data?.tree ?? [])[0] ?? null;
          if (folder) remember(folder);
          return folder;
        })
        .catch(() => {
          pending = undefined;
          return null;
        });
    }
  }
  return pending;
}

export function fileUrl(path: string) {
  return `https://raw.githubusercontent.com/${REPOSITORY}/${BRANCH}/${encodePath(path)}`;
}

export function formatBytes(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
