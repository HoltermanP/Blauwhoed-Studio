import { generateFromText } from "@/lib/openai";
import { handleGeneration } from "@/lib/generationRoute";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  return handleGeneration(req, (p) => generateFromText(p, "2304x1536"));
}
