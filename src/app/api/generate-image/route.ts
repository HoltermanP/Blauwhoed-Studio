import { NextResponse } from "next/server";
import { generateFromEdits, type GenerationParams } from "@/lib/openai";
import { loadReferenceFiles } from "@/lib/referenceImages";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  let body: GenerationParams;
  try {
    body = (await req.json()) as GenerationParams;
  } catch {
    return NextResponse.json({ error: "Ongeldige JSON in body." }, { status: 400 });
  }
  if (!body?.prompt || typeof body.prompt !== "string") {
    return NextResponse.json({ error: "prompt ontbreekt." }, { status: 400 });
  }
  try {
    const refs = await loadReferenceFiles();
    const dataUrl = await generateFromEdits(body, refs);
    return NextResponse.json({ dataUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
