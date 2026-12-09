import "server-only";
import sharp from "sharp";
import { layouts } from "@/data/layouts";

const WALL = 16;

/** Schema van de indeling: gekleurde ruimtes, ramen blauw, voordeur rood. */
export async function renderSkeleton(code: string) {
  const l = layouts[code];
  if (!l) throw new Error(`Geen indeling voor ${code}`);

  const portrait = l.w / l.d < 0.8;
  const [cw, ch] = portrait ? [1536, 2304] : [1920, 1920];
  const size = `${cw}x${ch}`;
  const margin = 220;
  const total = l.d + l.balcony.d;
  const s = Math.min((cw - 2 * margin) / l.w, (ch - 2 * margin) / total);
  const ox = (cw - l.w * s) / 2;
  const oy = (ch - total * s) / 2 + l.balcony.d * s;
  const X = (m: number) => (ox + m * s).toFixed(1);
  const Y = (m: number) => (oy + m * s).toFixed(1);
  const L = (m: number) => (m * s).toFixed(1);

  const parts: string[] = [`<rect width="${cw}" height="${ch}" fill="#ffffff"/>`];
  const b = l.balcony;
  parts.push(
    `<rect x="${X(b.x)}" y="${Y(-b.d)}" width="${L(b.w)}" height="${L(b.d)}" fill="#e3f3e3" stroke="#7a9a7a" stroke-width="6" stroke-dasharray="24 14"/>`
  );
  for (const r of l.rooms)
    for (const [x, y, w, h] of r.rects)
      parts.push(
        `<rect x="${X(x)}" y="${Y(y)}" width="${L(w)}" height="${L(h)}" fill="${r.color}" stroke="#555" stroke-width="6"/>`
      );
  parts.push(
    `<rect x="${X(0)}" y="${Y(0)}" width="${L(l.w)}" height="${L(l.d)}" fill="none" stroke="#111" stroke-width="${WALL}"/>`
  );
  for (const win of l.windows) {
    const y = win.side === "top" ? 0 : l.d;
    parts.push(
      `<line x1="${X(win.from)}" y1="${Y(y)}" x2="${X(win.to)}" y2="${Y(y)}" stroke="#1a73e8" stroke-width="${WALL + 8}"/>`
    );
  }
  const e = l.entrance;
  parts.push(
    `<line x1="${X(e.x - e.len / 2)}" y1="${Y(l.d)}" x2="${X(e.x + e.len / 2)}" y2="${Y(l.d)}" stroke="#d93025" stroke-width="${WALL + 8}"/>`
  );

  const png = await sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}">${parts.join("")}</svg>`)
  )
    .png()
    .toBuffer();
  return { png, size };
}
