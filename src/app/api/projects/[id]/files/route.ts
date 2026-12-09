import { NextResponse } from "next/server";
import { bad, failure, text } from "@/lib/apiHelpers";
import { DRAWING_KINDS } from "@/data/phases";
import { getProject, hideFile, insertFile, isUuid, readFile, updateFileKind } from "@/lib/studioStore";
import type { DrawingMeta } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };
const isKind = (k: unknown): k is string =>
  typeof k === "string" && (DRAWING_KINDS as readonly string[]).includes(k);

function cleanMeta(raw: unknown): DrawingMeta {
  if (typeof raw !== "string") return {};
  try {
    const m = JSON.parse(raw) as DrawingMeta;
    const num = (v: unknown) => (typeof v === "number" && v > 0 && v < 100_000 ? v : undefined);
    return {
      widthM: num(m.widthM),
      heightM: num(m.heightM),
      page: num(m.page),
      layers: Array.isArray(m.layers) ? m.layers.map((l) => text(l, 80)).slice(0, 200) : undefined,
    };
  } catch {
    return {};
  }
}

/** De browser zet PDF en DXF zelf om; hier komt altijd een afbeelding binnen. */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isUuid(id)) return bad("Onbekend project.", 404);
  try {
    const form = await req.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    const source = form.get("source");
    if (
      !(file instanceof Blob) ||
      !/^image\/(png|jpeg|webp)$/.test(file.type) ||
      !isKind(kind) ||
      !["pdf", "dxf", "afbeelding"].includes(String(source))
    ) {
      return bad("Ongeldige upload.");
    }
    if (!(await getProject(id))) return bad("Onbekend project.", 404);
    const row = await insertFile({
      projectId: id,
      name: text(form.get("name"), 200) || "Tekening",
      kind,
      source: String(source),
      mime: file.type,
      data: Buffer.from(await file.arrayBuffer()),
      meta: cleanMeta(form.get("meta")),
    });
    return NextResponse.json(row);
  } catch (err) {
    return failure(err);
  }
}

async function ownFile(projectId: string, fileId: string | null) {
  if (!isUuid(projectId) || !isUuid(fileId)) return null;
  const file = await readFile(fileId);
  return file && file.projectId === projectId ? fileId : null;
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");
  try {
    const fileId = await ownFile(id, url.searchParams.get("fileId"));
    if (!fileId || !isKind(kind)) return bad("Ongeldig verzoek.");
    await updateFileKind(fileId, kind);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    const fileId = await ownFile(id, new URL(req.url).searchParams.get("fileId"));
    if (!fileId) return bad("Ongeldig verzoek.");
    await hideFile(fileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
