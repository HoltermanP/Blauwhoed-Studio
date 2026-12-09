export {
  buildPrompt,
  buildEditPrompt,
  buildFloorPlanPrompt,
  buildInteriorPrompt,
  type HousingType,
} from "./prompts";

export type GenerateOptions = {
  size?: "1024x1024" | "2304x1536" | "2560x1328" | "1536x2304" | "1920x1920";
  area?: string;
  viewpoint?: string;
  layout?: string;
  quality?: "low" | "medium" | "high" | "xhigh" | "max" | "auto";
  signal?: AbortSignal;
};

export type GenerationResult = {
  dataUrl: string;
  createdAt: number;
  /** Gevuld als het beeld wel gemaakt is, maar niet in de database staat. */
  saveError?: string;
};

async function callApi(
  path: string,
  key: string,
  prompt: string,
  options: GenerateOptions
): Promise<GenerationResult> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      key,
      prompt,
      size: options.size,
      quality: options.quality,
      area: options.area,
      viewpoint: options.viewpoint,
      layout: options.layout,
    }),
    signal: options.signal,
  });

  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const j = (await res.json()) as { error?: string };
      if (j?.error) detail = j.error;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  const json = (await res.json()) as GenerationResult;
  if (!json.dataUrl) throw new Error("Onverwacht antwoordformaat van server.");
  return json;
}

export function generateImage(
  key: string,
  prompt: string,
  options: GenerateOptions = {}
): Promise<GenerationResult> {
  return callApi("/api/generate-image", key, prompt, options);
}

export function generateFloorPlan(
  key: string,
  prompt: string,
  options: GenerateOptions = {}
): Promise<GenerationResult> {
  return callApi("/api/generate-floor-plan", key, prompt, options);
}

export function generateInterior(
  key: string,
  prompt: string,
  options: GenerateOptions = {}
): Promise<GenerationResult> {
  return callApi("/api/generate-interior", key, prompt, options);
}
