import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const REFERENCE_FILES = ["08-sfeerbeeld.png", "04-invulling.png"];

let cached: File[] | null = null;

export async function loadReferenceFiles(): Promise<File[]> {
  if (cached) return cached;
  const files = await Promise.all(
    REFERENCE_FILES.map(async (name) => {
      const filePath = path.join(process.cwd(), "public", "forma", name);
      const buffer = await readFile(filePath);
      const blob = new Blob([new Uint8Array(buffer)], { type: "image/png" });
      return new File([blob], name, { type: "image/png" });
    })
  );
  cached = files;
  return files;
}
