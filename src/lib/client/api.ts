"use client";

/** fetch die de foutmelding van de server als Error gooit. */
export async function api<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    ...(json !== undefined
      ? { body: JSON.stringify(json), headers: { "Content-Type": "application/json" } }
      : {}),
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Geen JSON: bij een time-out stuurt Vercel een tekstpagina.
  }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error;
    throw new Error(
      message ?? (res.status === 504 ? "Het duurde te lang; probeer het opnieuw." : `Fout ${res.status}`)
    );
  }
  return data as T;
}

export type LibraryItem = {
  id: string;
  kind: string;
  name: string;
  category: string;
  supplier: string | null;
  description: string;
  prompt: string;
  sourceName: string | null;
  sourceUrl: string | null;
  imageAt: string | null;
};

export const libraryImageUrl = (i: Pick<LibraryItem, "id" | "imageAt">) =>
  i.imageAt ? `/api/library/${i.id}/image?v=${new Date(i.imageAt).getTime()}` : null;
