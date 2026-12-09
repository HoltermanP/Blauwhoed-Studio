import "server-only";

const ENDPOINT_EDITS = "https://api.openai.com/v1/images/edits";
const ENDPOINT_GENERATIONS = "https://api.openai.com/v1/images/generations";

// Sunburst: de 2.6-variant voor detail en consistentie met referentiebeelden.
const IMAGE_MODEL = "gpt-image-2.6-sunburst";

type OpenAiImageResponse = {
  data?: { b64_json?: string; url?: string }[];
  error?: { message?: string };
};

// 2560x1328 heeft de verhouding van de vogelvlucht-referentie.
type Size = "1024x1024" | "2304x1536" | "2560x1328" | "1536x2304" | "1920x1920";
type Quality = "low" | "medium" | "high" | "xhigh" | "max" | "auto";

// JPEG houdt grote beelden onder de responslimiet van Vercel (4,5 MB).
const OUTPUT_FORMAT = "jpeg";
const OUTPUT_COMPRESSION = 95;

export type GenerationParams = {
  prompt: string;
  size?: Size;
  quality?: Quality;
  area?: string;
  viewpoint?: string;
  /** Woningtype-code voor plattegronden. */
  layout?: string;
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
  if (item.b64_json) return `data:image/${OUTPUT_FORMAT};base64,${item.b64_json}`;
  if (item.url) {
    const r = await fetch(item.url);
    const buf = Buffer.from(await r.arrayBuffer());
    return `data:image/${OUTPUT_FORMAT};base64,${buf.toString("base64")}`;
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
    output_format: OUTPUT_FORMAT,
    output_compression: OUTPUT_COMPRESSION,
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
  fd.append("size", params.size ?? "2304x1536");
  fd.append("quality", params.quality ?? "max");
  fd.append("output_format", OUTPUT_FORMAT);
  fd.append("output_compression", String(OUTPUT_COMPRESSION));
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
