import FolderArchive from "@/components/FolderArchive";
import { getFolderTree } from "@/lib/folders";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const tree = await getFolderTree();
  return <FolderArchive initialTree={tree} />;
}
