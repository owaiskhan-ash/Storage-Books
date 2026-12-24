import { cookies } from "next/headers";
import App from "@/components/App";
import { getLibrary, VISITOR_COOKIE } from "@/lib/library";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const visitor = (await cookies()).get(VISITOR_COOKIE)?.value;
  const { books, kept } = await getLibrary(visitor);
  return <App books={books} initialKept={kept} />;
}
