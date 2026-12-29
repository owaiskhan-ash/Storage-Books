import { getFolderTree } from "@/lib/folders";

export const dynamic = "force-dynamic";

export async function GET() {
  const tree = await getFolderTree();
  return Response.json(
    { tree },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
