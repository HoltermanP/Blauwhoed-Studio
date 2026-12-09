import { NextResponse } from "next/server";
import { bad, failure, readBody, text } from "@/lib/apiHelpers";
import { LIBRARY_KINDS } from "@/data/phases";
import { hideLibraryItem, isUuid, listLibrary, saveLibraryItem } from "@/lib/studioStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await listLibrary());
  } catch (err) {
    return failure(err);
  }
}

export async function POST(req: Request) {
  const body = await readBody<Record<string, unknown>>(req);
  if (!body) return bad("Ongeldige JSON in body.");
  const kind = text(body.kind, 20);
  const name = text(body.name, 120);
  if (!LIBRARY_KINDS.some((k) => k.id === kind)) return bad("Onbekende bibliotheek.");
  if (!name) return bad("Naam ontbreekt.");
  const sourceUrl = text(body.sourceUrl, 500);
  if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) return bad("De bron moet een webadres zijn.");
  try {
    const id = await saveLibraryItem({
      id: isUuid(body.id) ? body.id : undefined,
      kind,
      name,
      category: text(body.category, 80),
      supplier: text(body.supplier, 120),
      description: text(body.description, 1000),
      prompt: text(body.prompt, 1000),
      sourceName: text(body.sourceName, 120),
      sourceUrl,
    });
    return NextResponse.json({ id });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!isUuid(id)) return bad("id ontbreekt.");
  try {
    await hideLibraryItem(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
