"use client";

import type { DrawingMeta } from "@/db/schema";

/** Vercel accepteert verzoeken tot 4,5 MB; hier blijven we ruim onder. */
const MAX_UPLOAD = 3_800_000;
const LONG_SIDE = 2600;
const MAX_PAGES = 12;

export type PreparedDrawing = {
  blob: Blob;
  name: string;
  source: "pdf" | "dxf" | "afbeelding";
  meta: DrawingMeta;
};

// pdf.js staat als los bestand in public/pdfjs (kopie uit node_modules/pdfjs-dist/build);
// webpack kan de module niet zelf bundelen.
const PDFJS = "/pdfjs/pdf.min.mjs";

async function pdfjs(): Promise<typeof import("pdfjs-dist")> {
  const lib = await import(/* webpackIgnore: true */ PDFJS);
  lib.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  return lib;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Omzetten mislukt."))), type, quality)
  );

/** PNG voor lijntekeningen; wordt dat te groot, dan JPEG. */
async function encode(canvas: HTMLCanvasElement): Promise<Blob> {
  const png = await toBlob(canvas, "image/png");
  if (png.size <= MAX_UPLOAD) return png;
  for (const q of [0.92, 0.8, 0.65]) {
    const jpg = await toBlob(canvas, "image/jpeg", q);
    if (jpg.size <= MAX_UPLOAD) return jpg;
  }
  throw new Error("De tekening is te groot, ook na verkleinen.");
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

async function fromPdf(file: File): Promise<PreparedDrawing[]> {
  const lib = await pdfjs();
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const out: PreparedDrawing[] = [];
  const pages = Math.min(doc.numPages, MAX_PAGES);
  const base = file.name.replace(/\.pdf$/i, "");
  for (let n = 1; n <= pages; n++) {
    const page = await doc.getPage(n);
    const raw = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: LONG_SIDE / Math.max(raw.width, raw.height) });
    const { canvas, ctx } = canvasOf(viewport.width, viewport.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    out.push({
      blob: await encode(canvas),
      name: doc.numPages > 1 ? `${base} (blad ${n})` : base,
      source: "pdf",
      meta: { page: n },
    });
  }
  return out;
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

// DXF-eenheden ($INSUNITS) naar meters.
const UNIT_TO_M: Record<number, number> = { 1: 0.0254, 2: 0.3048, 4: 0.001, 5: 0.01, 6: 1 };

async function fromDxf(file: File): Promise<PreparedDrawing[]> {
  const { Helper } = await import("dxf");
  const helper = new Helper(await file.text());
  let svg = helper.toSVG();
  const box = svg.match(/viewBox="([-\d.e+]+) ([-\d.e+]+) ([-\d.e+]+) ([-\d.e+]+)"/);
  const w = box ? Number(box[3]) : 0;
  const h = box ? Number(box[4]) : 0;
  if (!(w > 0) || !(h > 0)) throw new Error("In dit DXF-bestand staan geen tekenbare lijnen.");

  const scale = LONG_SIDE / Math.max(w, h);
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  svg = svg
    .replace('width="100%" height="100%"', `width="${width}" height="${height}"`)
    // Alles zwart: kleuren uit AutoCAD (geel, cyaan) vallen weg op wit.
    .replace(/stroke="rgb\([^)]*\)"/g, 'stroke="#000000"')
    .replace('stroke-width="0.1%"', 'stroke-width="0.12%"');

  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = await loadImage(url);
    const { canvas, ctx } = canvasOf(width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const unit = UNIT_TO_M[helper.parsed.header?.insUnits ?? 0];
    return [
      {
        blob: await encode(canvas),
        name: file.name.replace(/\.dxf$/i, ""),
        source: "dxf",
        meta: {
          ...(unit ? { widthM: w * unit, heightM: h * unit } : {}),
          layers: Object.keys(helper.parsed.tables?.layers ?? {}),
        },
      },
    ];
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function fromImage(file: File): Promise<PreparedDrawing[]> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, LONG_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const { canvas, ctx } = canvasOf(img.naturalWidth * scale, img.naturalHeight * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return [
      {
        blob: await encode(canvas),
        name: file.name.replace(/\.[a-z0-9]+$/i, ""),
        source: "afbeelding",
        meta: {},
      },
    ];
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Zet een tekening om naar één afbeelding per blad, klaar om te uploaden. */
export async function prepareDrawing(file: File): Promise<PreparedDrawing[]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".dwg")) {
    throw new Error("DWG kan niet gelezen worden. Exporteer in AutoCAD naar DXF of PDF.");
  }
  if (name.endsWith(".pdf") || file.type === "application/pdf") return fromPdf(file);
  if (name.endsWith(".dxf")) return fromDxf(file);
  if (file.type.startsWith("image/")) return fromImage(file);
  throw new Error("Dit bestandstype wordt niet ondersteund. Gebruik PDF, DXF, PNG of JPG.");
}

/** Leest de tekst uit een omschrijvingsdocument (PDF, Word of platte tekst). */
export async function readDocumentText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const lib = await pdfjs();
    const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent();
      pages.push(
        content.items
          .map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : ""))
          .join("")
      );
    }
    const text = pages.join("\n\n").trim();
    if (!text) {
      throw new Error("In deze PDF zit geen tekst (waarschijnlijk een scan). Lever een tekst-PDF of Word-bestand aan.");
    }
    return text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth/mammoth.browser");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return value.trim();
  }
  if (name.endsWith(".doc")) {
    throw new Error("Het oude .doc-formaat wordt niet gelezen. Sla het op als .docx of PDF.");
  }
  if (/\.(txt|md|json)$/.test(name) || file.type.startsWith("text/")) return (await file.text()).trim();
  throw new Error("Gebruik een PDF, Word-bestand (.docx) of tekstbestand.");
}
