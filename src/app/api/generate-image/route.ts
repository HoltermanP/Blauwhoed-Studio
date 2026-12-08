import { generateFromEdits } from "@/lib/openai";
import { loadReferenceFiles } from "@/lib/referenceImages";
import { handleGeneration } from "@/lib/generationRoute";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  return handleGeneration(req, async (p) =>
    generateFromEdits(p, await loadReferenceFiles(p.area, p.size))
  );
}
