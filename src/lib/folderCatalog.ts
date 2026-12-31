export const REPOSITORY = "owaiskhan-ash/Storage-Books";
export const BRANCH = "main";
export const LEGACY_YEAR = 2026;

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

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const MONTH_PATTERN =
  "(?:january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)";
const NIGHT_NAME = /\bnight\b/i;
const DAY_NAME = /\bday\b/i;
const dayFirst = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th|s[\\s._-]*th)?[\\s._-]+(${MONTH_PATTERN})\\b`, "i");
const monthFirst = new RegExp(`\\b(${MONTH_PATTERN})[\\s._-]+(\\d{1,2})(?:st|nd|rd|th)?\\b`, "i");
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const IMAGE_EXTENSION = /\.(?:avif|bmp|gif|heic|heif|jpe?g|png|svg|tiff?|webp)$/i;
const PREVIEW_EXTENSION = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

export interface TreeItemInput {
  path: string;
  type: string;
  size?: number;
}

export interface FolderDate {
  year: number;
  month: number;
  day: number;
  inferredYear: boolean;
  timestamp: number;
}

export interface FolderFile {
  path: string;
  relativePath: string;
  size: number;
  isImage: boolean;
  isPreviewable: boolean;
}

export type FolderTheme = "day" | "night" | "plain";

export interface FolderCollection {
  name: string;
  theme: FolderTheme;
  date: FolderDate | null;
  files: FolderFile[];
  images: FolderFile[];
  previews: FolderFile[];
  bytes: number;
  _isDownloading?: boolean;
  _cardDownloadUi?: {
    button: HTMLButtonElement;
    status: HTMLParagraphElement;
    progressWrap: HTMLDivElement;
    progressFill: HTMLSpanElement;
  };
}

export function isReservedDirectory(name: string): boolean {
  return name.startsWith(".") || RESERVED_DIRECTORIES.has(name.toLowerCase());
}

function validDate(year: number, month: number, day: number, inferredYear: boolean): FolderDate | null {
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day, inferredYear, timestamp };
}

export function parseFolderDate(name: string): FolderDate | null {
  const iso = name.match(/(?:^|[^\d])((?:19|20)\d{2})[-_./](\d{1,2})[-_./](\d{1,2})(?!\d)/);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]), false);

  const numeric = name.match(/(?:^|[^\d])(\d{1,2})[-_./](\d{1,2})[-_./]((?:19|20)\d{2})(?!\d)/);
  if (numeric) return validDate(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]), false);

  const firstDay = name.match(dayFirst);
  const firstMonth = name.match(monthFirst);
  if (!firstDay && !firstMonth) return null;

  const yearMatch = name.match(/\b(?:19|20)\d{2}\b/);
  const year = yearMatch ? Number(yearMatch[0]) : LEGACY_YEAR;
  const month = MONTHS[(firstDay ? firstDay[2] : firstMonth![1]).toLowerCase()];
  const day = Number(firstDay ? firstDay[1] : firstMonth![2]);
  return validDate(year, month, day, !yearMatch);
}

export function isImage(path: string): boolean {
  return IMAGE_EXTENSION.test(path);
}

export function isPreviewableImage(path: string): boolean {
  return PREVIEW_EXTENSION.test(path);
}

export function folderTheme(name?: string): FolderTheme {
  if (typeof name !== "string") return "plain";
  if (NIGHT_NAME.test(name)) return "night";
  if (DAY_NAME.test(name)) return "day";
  return "plain";
}

export function collectionsFromTree(tree: TreeItemInput[]): FolderCollection[] {
  const groups = new Map<string, FolderFile[]>();
  for (const item of tree) {
    if (item.type !== "blob" || typeof item.path !== "string") continue;
    const slash = item.path.indexOf("/");
    if (slash < 1) continue;
    const name = item.path.slice(0, slash);
    const relativePath = item.path.slice(slash + 1);
    if (isReservedDirectory(name) || !relativePath || relativePath.split("/").some((part) => part === "." || part === "..")) {
      continue;
    }
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push({
      path: item.path,
      relativePath,
      size: Number.isFinite(item.size) && (item.size ?? 0) >= 0 ? item.size! : 0,
      isImage: isImage(relativePath),
      isPreviewable: isPreviewableImage(relativePath),
    });
  }

  return [...groups.entries()]
    .map(([name, files]) => {
      files.sort((a, b) => collator.compare(a.relativePath, b.relativePath));
      const images = files.filter((file) => file.isImage);
      return {
        name,
        theme: folderTheme(name),
        date: parseFolderDate(name),
        files,
        images,
        previews: files.filter((file) => file.isPreviewable),
        bytes: files.reduce((sum, file) => sum + file.size, 0),
      };
    })
    .sort((a, b) => {
      if (a.date && b.date && a.date.timestamp !== b.date.timestamp) return b.date.timestamp - a.date.timestamp;
      if (a.date && !b.date) return -1;
      if (!a.date && b.date) return 1;
      return collator.compare(a.name, b.name);
    });
}

export function formatFolderDate(date: FolderDate | null): string {
  if (!date) return "UNDATED FOLDER";
  const month = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(new Date(date.timestamp));
  return `${month.toUpperCase()} ${String(date.day).padStart(2, "0")}${date.inferredYear ? "" : `, ${date.year}`}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}
