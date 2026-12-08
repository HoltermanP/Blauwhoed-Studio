import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AREAS, type AreaId } from "@/data/areas";

const BASE = path.join("public", "forma", "referentie", "vogelvlucht.png");

/** De hele vogelvlucht, of een uitsnede vergroot naar het uitvoerformaat. */
export async function loadReferenceFiles(
  area?: string,
  size = "2304x1536"
): Promise<File[]> {
  let buffer: Buffer = await readFile(path.join(process.cwd(), BASE));
  if (area !== undefined) {
    if (!Object.hasOwn(AREAS, area)) throw new Error(`Onbekende uitsnede: ${area}`);
    const { x, y, w } = AREAS[area as AreaId];
    const h = Math.round((w * 2) / 3);
    buffer = await sharp(buffer)
      .extract({
        left: Math.round(x - w / 2),
        top: Math.round(y - h / 2),
        width: w,
        height: h,
      })
      .resize(...(size.split("x").map(Number) as [number, number]), {
        kernel: "lanczos3",
      })
      .sharpen()
      .png()
      .toBuffer();
  }
  return [new File([new Uint8Array(buffer)], "referentie.png", { type: "image/png" })];
}
