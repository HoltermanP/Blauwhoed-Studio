import { NextResponse } from "next/server";
import {
  hideImages,
  imageUrl,
  insertImage,
  isValidKey,
  latestImages,
} from "@/lib/imageStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function failure(err: unknown) {
  console.error(err);
  const message = err instanceof Error ? err.message.slice(0, 200) : String(err);
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET() {
  try {
    const rows = await latestImages();
    return NextResponse.json(
      rows.map((r) => ({
        key: r.key,
        dataUrl: imageUrl(r.id),
        prompt: r.prompt,
        createdAt: r.createdAt.getTime(),
      }))
    );
  } catch (err) {
    return failure(err);
  }
}

/** Upload van een beeld dat alleen nog in de browser stond. */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const key = form.get("key");
    const prompt = form.get("prompt");
    const file = form.get("file");
    const createdAt = new Date(Number(form.get("createdAt")));
    if (
      !isValidKey(key) ||
      typeof prompt !== "string" ||
      !(file instanceof Blob) ||
      !/^image\/(png|jpeg|webp)$/.test(file.type) ||
      Number.isNaN(createdAt.getTime())
    ) {
      return NextResponse.json({ error: "Ongeldige upload." }, { status: 400 });
    }
    const id = await insertImage({
      key,
      prompt,
      mime: file.type,
      data: Buffer.from(await file.arrayBuffer()),
      createdAt,
    });
    return NextResponse.json({ dataUrl: imageUrl(id) });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(req: Request) {
  const key = new URL(req.url).searchParams.get("key");
  if (!isValidKey(key)) {
    return NextResponse.json({ error: "key ontbreekt of is ongeldig." }, { status: 400 });
  }
  try {
    await hideImages(key);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
