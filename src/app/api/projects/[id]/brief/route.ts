import { NextResponse } from "next/server";
import { bad, failure, readBody } from "@/lib/apiHelpers";
import { canExtract, extractBrief, extractError } from "@/lib/brief";
import { getProject, isUuid, updateProject } from "@/lib/studioStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Nieuwe documenttekst voor een bestaand project: bewaren en opnieuw uitlezen. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Onbekend project.", 404);
  const body = await readBody<{ sourceText?: string }>(req);
  const sourceText = typeof body?.sourceText === "string" ? body.sourceText : "";
  if (!sourceText.trim()) return bad("Er zat geen tekst in het document.");
  if (sourceText.length > 400_000) return bad("Het document is te lang (meer dan 400.000 tekens).");
  try {
    if (!(await getProject(id))) return bad("Onbekend project.", 404);
    await updateProject(id, { sourceText });
    if (!canExtract()) {
      return NextResponse.json({
        warning: "De tekst is bewaard, maar niet uitgelezen: ANTHROPIC_API_KEY ontbreekt.",
      });
    }
    try {
      const out = await extractBrief(sourceText);
      await updateProject(id, { brief: out.brief });
      return NextResponse.json({ brief: out.brief });
    } catch (err) {
      return NextResponse.json({ warning: `Uitlezen mislukte: ${extractError(err)}` });
    }
  } catch (err) {
    return failure(err);
  }
}
