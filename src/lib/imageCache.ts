import { get, set, del, keys } from "idb-keyval";

const PREFIX = "img:";

export type CachedImage = {
  /** Bron voor <img>: URL naar de database, of een data-URL zolang niet opgeslagen. */
  dataUrl: string;
  prompt: string;
  createdAt: number;
  /** Lokale kopie die al in de database staat. */
  uploaded?: boolean;
};

export async function getCachedImage(key: string): Promise<CachedImage | null> {
  const v = await get<CachedImage>(PREFIX + key);
  return v ?? null;
}

export async function setCachedImage(
  key: string,
  value: CachedImage
): Promise<void> {
  await set(PREFIX + key, value);
}

export async function deleteCachedImage(key: string): Promise<void> {
  await del(PREFIX + key);
}

export async function listImageKeys(): Promise<string[]> {
  const all = await keys();
  return all
    .filter((k): k is string => typeof k === "string" && k.startsWith(PREFIX))
    .map((k) => k.slice(PREFIX.length));
}

export async function clearAllImages(): Promise<void> {
  const all = await listImageKeys();
  await Promise.all(all.map(deleteCachedImage));
}

export function imageKey(styleId: string, sceneIndex: number): string {
  return `${styleId}:${sceneIndex}`;
}

export function floorKey(styleId: string, typeCode: string): string {
  return `${styleId}:floor:${typeCode}`;
}

export function interiorKey(styleId: string, typeCode: string): string {
  return `${styleId}:interior:${typeCode}`;
}
