import { NextResponse } from "next/server";
import { bad, failure } from "@/lib/apiHelpers";
import { hideDesign, isUuid, readDesignImage } from "@/lib/studioStore";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** Het beeld zelf. */
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    const row = await readDesignImage(id);
    if (!row) return bad("Niet gevonden.", 404);
    return new Response(new Uint8Array(row.data), {
      headers: { "Content-Type": row.mime, "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    await hideDesign(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
