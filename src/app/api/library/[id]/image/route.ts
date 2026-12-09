import { NextResponse } from "next/server";
import sharp from "sharp";
import { bad, failure } from "@/lib/apiHelpers";
import { generateFromText } from "@/lib/openai";
import { isUuid, libraryByIds, readLibraryImage, setLibraryImage } from "@/lib/studioStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

type Ctx = { params: Promise<{ id: string }> };
type Item = { kind: string; name: string; category: string; prompt: string; description: string };

/** Vierkant en klein: het is een keuzetegel, geen presentatiebeeld. */
const toTile = (data: Buffer) =>
  sharp(data).rotate().resize(768, 768, { fit: "cover" }).jpeg({ quality: 84 }).toBuffer();

function samplePrompt(item: Item): string {
  const look = item.prompt || [item.name, item.description].filter(Boolean).join(": ");
  const tail = "Overcast daylight, natural colours, sharp focus. No text, labels, logos or people.";
  if (item.kind !== "materiaal") {
    return `Photograph of a recently built Dutch housing project, seen from the street at eye level. ${look} ${tail}`;
  }
  const subject: Record<string, string> = {
    Gevel: "Straight-on photograph of a facade surface about 2 m wide, filling the whole frame",
    Dak: "Photograph of a roof surface seen from slightly above, filling the whole frame",
    Kozijnen: "Photograph of a single window in a facade, frame and glazing clearly visible",
    Bestrating: "Photograph looking down at a paved surface about 2 m wide, filling the whole frame",
    Groen: "Photograph of the planting as applied on a building or in a residential courtyard",
    Constructie: "Photograph of the building structure as visible on a construction site or in an interior",
  };
  return `${subject[item.category] ?? "Close-up photograph of the building material as applied on a building"}. Material sample for an architect's library: ${look} ${tail}`;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    const row = await readLibraryImage(id);
    if (!row) return bad("Niet gevonden.", 404);
    // De URL krijgt de versie mee (?v=), dus lang cachen kan.
    return new Response(new Uint8Array(row.data), {
      headers: { "Content-Type": row.mime, "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    return failure(err);
  }
}

/** Met een bestand: eigen beeld uploaden. Zonder: een voorbeeld laten genereren. */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    const [item] = await libraryByIds([id]);
    if (!item) return bad("Niet gevonden.", 404);

    let source: Buffer;
    if (req.headers.get("content-type")?.includes("multipart/form-data")) {
      const file = (await req.formData()).get("file");
      if (!(file instanceof Blob) || !/^image\/(png|jpeg|webp)$/.test(file.type)) {
        return bad("Upload een PNG, JPG of WebP.");
      }
      source = Buffer.from(await file.arrayBuffer());
    } else {
      const dataUrl = await generateFromText({
        prompt: samplePrompt(item),
        size: "1024x1024",
        quality: "medium",
      });
      source = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
    }
    const imageAt = await setLibraryImage(id, { mime: "image/jpeg", data: await toTile(source) });
    return NextResponse.json({ imageAt });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Niet gevonden.", 404);
  try {
    await setLibraryImage(id, null);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
