import type { CachedImage } from "./imageCache";

async function check(res: Response): Promise<Response> {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res;
}

export async function fetchStoredImages(): Promise<Record<string, CachedImage>> {
  const res = await check(await fetch("/api/images", { cache: "no-store" }));
  const rows = (await res.json()) as (CachedImage & { key: string })[];
  return Object.fromEntries(rows.map(({ key, ...img }) => [key, img]));
}

export async function uploadImage(key: string, img: CachedImage): Promise<void> {
  const form = new FormData();
  form.append("key", key);
  form.append("prompt", img.prompt);
  form.append("createdAt", String(img.createdAt));
  form.append("file", await (await fetch(img.dataUrl)).blob(), "image.png");
  await check(await fetch("/api/images", { method: "POST", body: form }));
}

export async function hideStoredImages(key: string): Promise<void> {
  await check(
    await fetch(`/api/images?key=${encodeURIComponent(key)}`, { method: "DELETE" })
  );
}
