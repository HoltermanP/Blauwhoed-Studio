import "server-only";
import { NextResponse } from "next/server";
import type { GenerationParams } from "@/lib/openai";
import { imageUrl, insertImage, isValidKey } from "@/lib/imageStore";

type Body = GenerationParams & { key?: string };

/** Genereert een beeld en slaat het serverside op voordat het teruggaat. */
export async function handleGeneration(
  req: Request,
  generate: (params: GenerationParams) => Promise<string>
) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Ongeldige JSON in body." }, { status: 400 });
  }
  if (!body?.prompt || typeof body.prompt !== "string") {
    return NextResponse.json({ error: "prompt ontbreekt." }, { status: 400 });
  }
  const { key, prompt } = body;
  if (!isValidKey(key)) {
    return NextResponse.json({ error: "key ontbreekt of is ongeldig." }, { status: 400 });
  }

  let dataUrl: string;
  try {
    dataUrl = await generate(body);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const createdAt = Date.now();
  try {
    const id = await insertImage({
      key,
      prompt,
      mime: dataUrl.slice(5, dataUrl.indexOf(";")),
      data: Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64"),
      createdAt: new Date(createdAt),
    });
    return NextResponse.json({ dataUrl: imageUrl(id), createdAt });
  } catch (err) {
    console.error("Opslaan in database mislukt", err);
    // Het beeld is al betaald: geef het toch terug, de browser uploadt het later.
    const saveError = err instanceof Error ? err.message.slice(0, 200) : String(err);
    return NextResponse.json({ dataUrl, createdAt, saveError });
  }
}
