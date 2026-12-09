import { NextResponse } from "next/server";
import sharp from "sharp";
import { bad, failure, readBody, text } from "@/lib/apiHelpers";
import { phaseById, viewById, type PhaseId, type ViewId } from "@/data/phases";
import { buildDesignPrompt } from "@/lib/designPrompt";
import { generateFromEdits, generateFromText } from "@/lib/openai";
import {
  getProject,
  insertDesign,
  isUuid,
  libraryByIds,
  readDesignImage,
  readFile,
} from "@/lib/studioStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

type Body = {
  projectId?: string;
  phase?: string;
  view?: string;
  conceptId?: string | null;
  architectureId?: string | null;
  materialIds?: string[];
  drawingId?: string | null;
  parentId?: string | null;
  notes?: string;
};

/** Verkleint een referentie tot wat het beeldmodel nodig heeft. */
async function asReference(data: Buffer, name: string): Promise<File> {
  const png = await sharp(data)
    .flatten({ background: "#ffffff" })
    .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  return new File([new Uint8Array(png)], name, { type: "image/png" });
}

export async function POST(req: Request) {
  const body = await readBody<Body>(req);
  if (!body) return bad("Ongeldige JSON in body.");
  const phase = phaseById[body.phase as PhaseId];
  const view = viewById[body.view as ViewId];
  if (!isUuid(body.projectId) || !phase || !view) return bad("Project, fase of beeldtype ontbreekt.");
  const materialIds = (Array.isArray(body.materialIds) ? body.materialIds : []).filter(isUuid).slice(0, 8);
  const conceptId = isUuid(body.conceptId) ? body.conceptId : null;
  const architectureId = isUuid(body.architectureId) ? body.architectureId : null;
  const drawingId = isUuid(body.drawingId) ? body.drawingId : null;
  const parentId = isUuid(body.parentId) ? body.parentId : null;
  const notes = text(body.notes, 1500);

  try {
    const project = await getProject(body.projectId);
    if (!project) return bad("Onbekend project.", 404);

    const [items, drawing, parent] = await Promise.all([
      libraryByIds([conceptId, architectureId, ...materialIds].filter(isUuid)),
      drawingId ? readFile(drawingId) : null,
      parentId ? readDesignImage(parentId) : null,
    ]);
    if (drawing && drawing.projectId !== project.id) return bad("De tekening hoort niet bij dit project.");
    if (parent && parent.projectId !== project.id) return bad("Het ontwerp hoort niet bij dit project.");
    const byId = new Map(items.map((i) => [i.id, i]));

    const prompt = buildDesignPrompt({
      phase: phase.id,
      view: view.id,
      projectName: project.name,
      location: project.location,
      brief: project.brief,
      concept: conceptId ? byId.get(conceptId) : null,
      architecture: architectureId ? byId.get(architectureId) : null,
      materials: materialIds.flatMap((id) => byId.get(id) ?? []),
      drawing: drawing ? { kind: drawing.kind, meta: drawing.meta } : null,
      hasParent: Boolean(parent),
      notes,
    });

    const references: File[] = [];
    if (drawing) references.push(await asReference(drawing.data, "tekening.png"));
    if (parent) references.push(await asReference(parent.data, "vorige-fase.png"));

    const params = { prompt, size: view.size, quality: phase.quality };
    const dataUrl = references.length
      ? await generateFromEdits(params, references)
      : await generateFromText(params);

    const row = await insertDesign({
      projectId: project.id,
      phase: phase.id,
      view: view.id,
      conceptId,
      architectureId,
      materialIds,
      drawingId: drawing ? drawingId : null,
      parentId: parent ? parentId : null,
      notes,
      prompt,
      mime: dataUrl.slice(5, dataUrl.indexOf(";")),
      data: Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64"),
    });
    return NextResponse.json(row);
  } catch (err) {
    return failure(err);
  }
}
