import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { bad, failure, readBody, text } from "@/lib/apiHelpers";
import { canExtract, extractBrief, extractError } from "@/lib/brief";
import { createProject } from "@/lib/studioStore";
import type { Brief } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

function authorised(req: Request): boolean {
  const expected = process.env.IMPORT_TOKEN;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/**
 * Koppeling voor de applicatie die de projectomschrijving aanlevert.
 * POST { name, location?, description } met header Authorization: Bearer <IMPORT_TOKEN>.
 */
export async function POST(req: Request) {
  if (!process.env.IMPORT_TOKEN) return bad("IMPORT_TOKEN is niet ingesteld.", 503);
  if (!authorised(req)) return bad("Niet toegestaan.", 401);
  const body = await readBody<{ name?: string; location?: string; description?: string }>(req);
  if (!body) return bad("Ongeldige JSON in body.");
  const sourceText = typeof body.description === "string" ? body.description : "";
  if (sourceText.length > 400_000) return bad("description is te lang (meer dan 400.000 tekens).");
  let name = text(body.name, 200);
  let location = text(body.location, 200);
  let brief: Brief | null = null;
  let warning: string | undefined;
  if (sourceText.trim() && canExtract()) {
    try {
      const out = await extractBrief(sourceText);
      brief = out.brief;
      name ||= out.naam;
      location ||= out.locatie;
    } catch (err) {
      warning = `Uitlezen mislukte: ${extractError(err)}`;
    }
  }
  if (!name) return bad("name ontbreekt.");
  try {
    const id = await createProject({ name, location, sourceText, brief });
    return NextResponse.json({ id, url: `/projecten/${id}`, warning });
  } catch (err) {
    return failure(err);
  }
}
