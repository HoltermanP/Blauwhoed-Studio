import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { images } from "@/db/schema";

const KEY_PATTERN = /^[a-z0-9_-]+(:(floor|interior))?:[A-Za-z0-9 _-]+$/i;

export function isValidKey(key: unknown): key is string {
  return typeof key === "string" && key.length <= 100 && KEY_PATTERN.test(key);
}

export const imageUrl = (id: string) => `/api/images/${id}`;

export async function insertImage(input: {
  key: string;
  prompt: string;
  mime: string;
  data: Buffer;
  createdAt: Date;
}): Promise<string> {
  const db = getDb();
  const [row] = await db
    .insert(images)
    .values(input)
    // Bestaat de rij al, dan alleen het id teruggeven; deletedAt blijft staan.
    .onConflictDoUpdate({
      target: [images.key, images.createdAt],
      set: { key: sql`excluded.key` },
    })
    .returning({ id: images.id });
  return row.id;
}

/** Nieuwste niet-verwijderde versie per key, zonder de beelddata. */
export async function latestImages() {
  return getDb()
    .selectDistinctOn([images.key], {
      key: images.key,
      id: images.id,
      prompt: images.prompt,
      createdAt: images.createdAt,
    })
    .from(images)
    .where(isNull(images.deletedAt))
    .orderBy(images.key, desc(images.createdAt));
}

export async function readImage(id: string) {
  const [row] = await getDb()
    .select({ mime: images.mime, data: images.data })
    .from(images)
    .where(eq(images.id, id));
  return row ?? null;
}

/** Soft delete: de rijen blijven in de database staan. */
export async function hideImages(key: string): Promise<void> {
  await getDb()
    .update(images)
    .set({ deletedAt: new Date() })
    .where(and(eq(images.key, key), isNull(images.deletedAt)));
}
