import { stat } from "node:fs/promises";
import { join } from "node:path";
import { cookies } from "next/headers";
import App from "@/components/App";
import { getLibrary, VISITOR_COOKIE } from "@/lib/library";

export const dynamic = "force-dynamic";

// Only advertise archives explicitly staged for this preview. Clones never
// expose their own source, environment or database via a download endpoint.
async function availableReleases() {
  try {
    const folder = join(process.cwd(), "public", "downloads");
    const [website, complete, github] = await Promise.all([
      stat(join(folder, "book-storage-website.zip")),
      stat(join(folder, "book-storage-complete.zip")),
      stat(join(folder, "book-storage-github.zip")).catch(() => null),
      stat(join(folder, "PROJECT-FILES.txt")),
    ]);
    if (website.size && complete.size) return { website: website.size, complete: complete.size, github: github?.size };
  } catch { /* The published website has no development downloads. */ }
}

export default async function HomePage() {
  const visitor = (await cookies()).get(VISITOR_COOKIE)?.value;
  const [{ books, kept, serverKeeps }, releases] = await Promise.all([getLibrary(visitor), availableReleases()]);
  return <App books={books} initialKept={kept} serverKeeps={serverKeeps} releases={releases} />;
}
