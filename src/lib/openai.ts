import "server-only";

const ENDPOINT_EDITS = "https://api.openai.com/v1/images/edits";
const ENDPOINT_GENERATIONS = "https://api.openai.com/v1/images/generations";

// Sunburst: de 2.6-variant voor detail en consistentie met referentiebeelden.
const IMAGE_MODEL = "gpt-image-2.6-sunburst";

type OpenAiImageResponse = {
  data?: { b64_json?: string; url?: string }[];
  error?: { message?: string };
};

// 1856x960 is exact het formaat van de vogelvlucht-referentie.
type Size = "1024x1024" | "1536x1024" | "1024x1536" | "1856x960";
type Quality = "low" | "medium" | "high" | "auto";

export type GenerationParams = {
  prompt: string;
  size?: Size;
  quality?: Quality;
  area?: string;
};

function getApiKey(): string {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      "OPENAI_API_KEY ontbreekt. Voeg de sleutel toe aan .env.local in de project root."
    );
  }
  return key;
}

async function readJson(res: Response): Promise<OpenAiImageResponse> {
  try {
    return (await res.json()) as OpenAiImageResponse;
  } catch {
    return {};
  }
}

async function resolveDataUrl(res: Response): Promise<string> {
  const json = await readJson(res);
  const item = json.data?.[0];
  if (!item) throw new Error("Geen beeld terug van OpenAI.");
  if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
  if (item.url) {
    const r = await fetch(item.url);
    const buf = Buffer.from(await r.arrayBuffer());
    return `data:image/png;base64,${buf.toString("base64")}`;
  }
  throw new Error("Onverwacht antwoordformaat van OpenAI.");
}

async function errorMessage(res: Response): Promise<string> {
  const json = await readJson(res);
  return json.error?.message ?? `${res.status} ${res.statusText}`;
}

export async function generateFromText(
  params: GenerationParams,
  defaultSize: Size = "1024x1024"
): Promise<string> {
  const body = {
    model: IMAGE_MODEL,
    prompt: params.prompt,
    size: params.size ?? defaultSize,
    quality: params.quality ?? "high",
    n: 1,
  };
  const res = await fetch(ENDPOINT_GENERATIONS, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return resolveDataUrl(res);
}

export async function generateFromEdits(
  params: GenerationParams,
  referenceFiles: File[]
): Promise<string> {
  const fd = new FormData();
  fd.append("model", IMAGE_MODEL);
  fd.append("prompt", params.prompt);
  fd.append("size", params.size ?? "1536x1024");
  fd.append("quality", params.quality ?? "high");
  fd.append("n", "1");
  for (const file of referenceFiles) {
    fd.append("image[]", file, file.name);
  }
  const res = await fetch(ENDPOINT_EDITS, {
    method: "POST",
    headers: { Authorization: `Bearer ${getApiKey()}` },
    body: fd,
  });
  if (!res.ok) throw new Error(await errorMessage(res));
  return resolveDataUrl(res);
}
