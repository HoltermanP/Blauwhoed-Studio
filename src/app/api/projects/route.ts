import { NextResponse } from "next/server";
import { bad, failure, readBody, text } from "@/lib/apiHelpers";
import { canExtract, extractBrief, extractError } from "@/lib/brief";
import { createProject, listProjects } from "@/lib/studioStore";
import type { Brief } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_SOURCE = 400_000;

export async function GET() {
  try {
    return NextResponse.json(await listProjects());
  } catch (err) {
    return failure(err);
  }
}

/** Nieuw project; met documenttekst erbij worden de gegevens direct uitgelezen. */
export async function POST(req: Request) {
  const body = await readBody<{ name?: string; location?: string; sourceText?: string }>(req);
  if (!body) return bad("Ongeldige JSON in body.");
  const sourceText = typeof body.sourceText === "string" ? body.sourceText : "";
  if (sourceText.length > MAX_SOURCE) {
    return bad("Het document is te lang om in één keer te verwerken (meer dan 400.000 tekens).");
  }
  let name = text(body.name, 200);
  let location = text(body.location, 200);
  let brief: Brief | null = null;
  let warning: string | undefined;

  if (sourceText.trim()) {
    if (!canExtract()) {
      warning =
        "De tekst is bewaard, maar niet uitgelezen: ANTHROPIC_API_KEY ontbreekt. Vul de gegevens met de hand in.";
    } else {
      try {
        const out = await extractBrief(sourceText);
        brief = out.brief;
        name ||= out.naam;
        location ||= out.locatie;
      } catch (err) {
        warning = `De tekst is bewaard, maar uitlezen mislukte: ${extractError(err)}`;
      }
    }
  }
  if (!name) return bad("Geef het project een naam.");
  try {
    const id = await createProject({ name, location, sourceText, brief });
    return NextResponse.json({ id, warning });
  } catch (err) {
    return failure(err);
  }
}
