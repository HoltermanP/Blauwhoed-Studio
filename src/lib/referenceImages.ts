import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AREAS, type AreaId } from "@/data/areas";
import { VIEWPOINTS, type ViewpointId } from "@/data/viewpoints";

const BASE = path.join("public", "forma", "referentie", "vogelvlucht.png");

async function crop(base: Buffer, area: string, size: string): Promise<Buffer> {
  if (!Object.hasOwn(AREAS, area)) throw new Error(`Onbekende uitsnede: ${area}`);
  const { x, y, w } = AREAS[area as AreaId];
  const h = Math.round((w * 2) / 3);
  return sharp(base)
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

const asFile = (buffer: Buffer, name: string) =>
  new File([new Uint8Array(buffer)], name, { type: "image/png" });

/**
 * - area: uitsnede van de vogelvlucht (zelfde camera, wordt bewerkt)
 * - viewpoint: nieuw standpunt op de grond; krijgt de hele vogelvlucht plus
 *   een uitsnede rond het standpunt als geometrie-referentie
 * - geen van beide: de hele vogelvlucht
 */
export async function loadReferenceFiles(
  opts: { area?: string; viewpoint?: string },
  size = "2304x1536"
): Promise<File[]> {
  const base = await readFile(path.join(process.cwd(), BASE));
  if (opts.viewpoint !== undefined) {
    if (!Object.hasOwn(VIEWPOINTS, opts.viewpoint)) {
      throw new Error(`Onbekend standpunt: ${opts.viewpoint}`);
    }
    const vp = VIEWPOINTS[opts.viewpoint as ViewpointId];
    return [asFile(base, "overzicht.png"), asFile(await crop(base, vp.area, size), "detail.png")];
  }
  if (opts.area !== undefined) return [asFile(await crop(base, opts.area, size), "referentie.png")];
  return [asFile(base, "referentie.png")];
}
