import { NextResponse } from "next/server";
import { bad, failure, readBody, text } from "@/lib/apiHelpers";
import {
  getProject,
  hideProject,
  isUuid,
  listDesigns,
  listFiles,
  updateProject,
} from "@/lib/studioStore";
import type { Brief } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Onbekend project.", 404);
  try {
    const project = await getProject(id);
    if (!project) return bad("Onbekend project.", 404);
    const [files, designs] = await Promise.all([listFiles(id), listDesigns(id)]);
    return NextResponse.json({ project, files, designs });
  } catch (err) {
    return failure(err);
  }
}

const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => text(x, 300)).filter(Boolean).slice(0, 40) : [];

function cleanBrief(b: Partial<Brief>): Brief {
  const n = Number(b.aantalWoningen);
  return {
    samenvatting: text(b.samenvatting, 2000),
    programma: text(b.programma, 2000),
    aantalWoningen: b.aantalWoningen != null && Number.isFinite(n) && n > 0 ? Math.round(n) : null,
    woningtypen: list(b.woningtypen),
    doelgroep: text(b.doelgroep, 1000),
    bouwlagen: text(b.bouwlagen, 1000),
    buitenruimte: text(b.buitenruimte, 1000),
    duurzaamheid: text(b.duurzaamheid, 1000),
    randvoorwaarden: list(b.randvoorwaarden),
  };
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Onbekend project.", 404);
  const body = await readBody<{ name?: string; location?: string; brief?: Partial<Brief> }>(req);
  if (!body) return bad("Ongeldige JSON in body.");
  const patch: Parameters<typeof updateProject>[1] = {};
  if (body.name !== undefined) {
    const name = text(body.name, 200);
    if (!name) return bad("Naam mag niet leeg zijn.");
    patch.name = name;
  }
  if (body.location !== undefined) patch.location = text(body.location, 200);
  if (body.brief) patch.brief = cleanBrief(body.brief);
  try {
    await updateProject(id, patch);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Onbekend project.", 404);
  try {
    await hideProject(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
