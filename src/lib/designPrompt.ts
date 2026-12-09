import type { Brief, DrawingMeta } from "@/db/schema";
import { viewById, type PhaseId, type ViewId } from "@/data/phases";

type Item = { name: string; category: string; prompt: string; description: string };

export type DesignPromptInput = {
  phase: PhaseId;
  view: ViewId;
  projectName: string;
  location: string;
  brief: Brief | null;
  concept?: Item | null;
  architecture?: Item | null;
  materials: Item[];
  drawing?: { kind: string; meta: DrawingMeta } | null;
  hasParent: boolean;
  notes: string;
};

const NEGATIVES =
  "No text, logos, watermarks, dimension lines or drawing annotations in the image unless the view is a plan. No distorted people, no extra buildings that are not part of the plan.";

/** Hoe strak het model zich aan de aangeleverde tekening moet houden. */
function drawingRule(phase: PhaseId, view: ViewId, kind: string, hasDrawing: boolean): string {
  if (!hasDrawing) {
    return phase === "concept"
      ? "There is no drawing yet: propose a plausible massing and site layout that fits the programme."
      : "There is no drawing supplied: stay as close as possible to the programme and keep the proposal realistic and buildable.";
  }
  const what = kind === "schets" ? "rough sketch" : kind === "overig" ? "drawing" : `${kind} drawing`;
  if (phase === "concept") {
    return `The first reference image is a ${what} of the project. Treat it as the intended layout: keep the position, footprint and orientation of the buildings and open spaces, but you are free to design the architecture, roof shapes and facades.`;
  }
  if (phase === "vo") {
    return `The first reference image is a ${what} of the project. Keep every building footprint, building height, street, path and open space exactly where the drawing puts it. Work out the facade composition, window rhythm, materials and landscaping within those contours; do not add, remove or move volumes.`;
  }
  // Zelfde projectie als de tekening: lijn voor lijn overnemen. Anders: er strikt uit afleiden.
  const sameProjection =
    view === "plattegrond" || view === "situatie" || (view === "gevel" && kind === "gevel");
  if (sameProjection) {
    return `The first reference image is the approved ${what}. It is binding: every line, wall, opening, dimension and proportion stays exactly as drawn, at the same position in the image. Only add materials, colour, light, shadow, planting and furnishing. Change nothing in the geometry.`;
  }
  return `The first reference image is the approved ${what}. It is binding: derive this view strictly from it. The number of buildings, their footprints, positions, spacing, proportions and every drawn opening must match the drawing; invent nothing that the drawing contradicts. Only materials, light, planting and furnishing are yours to add.`;
}

function briefLines(b: Brief | null): string[] {
  if (!b) return [];
  const out: string[] = [];
  if (b.programma) out.push(`Programme: ${b.programma}`);
  if (b.aantalWoningen) out.push(`Number of homes: ${b.aantalWoningen}`);
  if (b.woningtypen.length) out.push(`Home types: ${b.woningtypen.join(", ")}`);
  if (b.bouwlagen) out.push(`Height and building form: ${b.bouwlagen}`);
  if (b.doelgroep) out.push(`Residents: ${b.doelgroep}`);
  if (b.buitenruimte) out.push(`Outdoor space: ${b.buitenruimte}`);
  if (b.duurzaamheid) out.push(`Sustainability: ${b.duurzaamheid}`);
  if (b.randvoorwaarden.length) out.push(`Hard constraints: ${b.randvoorwaarden.join("; ")}`);
  return out;
}

const describe = (i: Item) => i.prompt || [i.name, i.description].filter(Boolean).join(": ");

export function buildDesignPrompt(p: DesignPromptInput): string {
  const view = viewById[p.view];
  const isPlan = p.view === "plattegrond" || p.view === "situatie";
  const parts: string[] = [];

  parts.push(
    `${isPlan ? "Architectural presentation drawing" : "Photorealistic architectural visualisation"} of the Dutch residential project "${p.projectName}"${p.location ? ` in ${p.location}, the Netherlands` : " in the Netherlands"}.`
  );
  parts.push(`View: ${view.prompt}`);
  parts.push(drawingRule(p.phase, p.view, p.drawing?.kind ?? "", Boolean(p.drawing)));

  if (p.drawing?.meta.widthM && p.drawing.meta.heightM) {
    parts.push(
      `The drawing covers ${p.drawing.meta.widthM.toFixed(1)} m by ${p.drawing.meta.heightM.toFixed(1)} m; use this for the scale of doors, windows, people, cars and trees.`
    );
  }
  if (p.hasParent) {
    parts.push(
      `The ${p.drawing ? "second" : "first"} reference image is the design chosen in the previous phase. Continue that same design: same architecture, materials, colours and atmosphere, worked out in more detail and more precisely.`
    );
  }

  const brief = briefLines(p.brief);
  if (brief.length) parts.push(`Project facts (the text may be Dutch):\n- ${brief.join("\n- ")}`);

  if (p.concept) parts.push(`Housing concept: ${describe(p.concept)}`);
  if (p.architecture) parts.push(`Architectural style: ${describe(p.architecture)}`);
  if (p.materials.length) {
    parts.push(
      `Materials, apply exactly these:\n- ${p.materials
        .map((m) => `${m.category || "Material"}: ${describe(m)}`)
        .join("\n- ")}`
    );
  }
  if (p.notes.trim()) parts.push(`Additional wishes from the designer: ${p.notes.trim()}`);

  parts.push(
    isPlan
      ? "Crisp lines, even lighting, white background."
      : "Dutch daylight with soft clouds, natural colours, sharp focus throughout, shot on a full-frame camera. It must look like a real photograph of a built project, not a render."
  );
  parts.push(NEGATIVES);
  return parts.join("\n\n");
}
