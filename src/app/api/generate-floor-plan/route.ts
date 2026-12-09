import { generateFromEdits, type GenerationParams } from "@/lib/openai";
import { renderSkeleton } from "@/lib/floorSkeleton";
import { handleGeneration } from "@/lib/generationRoute";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request) {
  return handleGeneration(req, async (p) => {
    const { png, size } = await renderSkeleton(p.layout ?? "");
    const file = new File([new Uint8Array(png)], "schema.png", { type: "image/png" });
    return generateFromEdits(
      { ...p, size: size as GenerationParams["size"], quality: "xhigh" },
      [file]
    );
  });
}
