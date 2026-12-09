import { bad, failure } from "@/lib/apiHelpers";
import { isUuid, readFile } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    const row = await readFile(id);
    if (!row) return bad("Niet gevonden.", 404);
    return new Response(new Uint8Array(row.data), {
      headers: { "Content-Type": row.mime, "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    return failure(err);
  }
}
