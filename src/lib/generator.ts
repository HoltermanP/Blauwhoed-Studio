export {
  buildPrompt,
  buildEditPrompt,
  buildFloorPlanPrompt,
  buildInteriorPrompt,
  type HousingType,
} from "./prompts";

export type GenerateOptions = {
  size?: "1024x1024" | "1536x1024" | "1024x1536";
  quality?: "low" | "medium" | "high" | "auto";
  signal?: AbortSignal;
};

type ApiResponse = { dataUrl: string };

async function callApi(
  path: string,
  prompt: string,
  options: GenerateOptions
): Promise<string> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      size: options.size,
      quality: options.quality,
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

  const json = (await res.json()) as ApiResponse;
  if (!json.dataUrl) throw new Error("Onverwacht antwoordformaat van server.");
  return json.dataUrl;
}

export function generateImage(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  return callApi("/api/generate-image", prompt, options);
}

export function generateFloorPlan(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  return callApi("/api/generate-floor-plan", prompt, options);
}

export function generateInterior(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  return callApi("/api/generate-interior", prompt, options);
}
