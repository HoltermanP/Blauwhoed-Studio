import "server-only";
import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  designs,
  libraryItems,
  projectFiles,
  projects,
  type Brief,
  type DrawingMeta,
} from "@/db/schema";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

// ---------- projecten ----------

export async function listProjects() {
  const db = getDb();
  return db
    .select({
      id: projects.id,
      name: projects.name,
      location: projects.location,
      brief: projects.brief,
      createdAt: projects.createdAt,
      designCount: sql<number>`(select count(*)::int from ${designs} d where d.project_id = ${projects.id} and d.deleted_at is null)`,
    })
    .from(projects)
    .where(isNull(projects.deletedAt))
    .orderBy(desc(projects.createdAt));
}

export async function createProject(input: {
  name: string;
  location?: string;
  sourceText?: string;
  brief?: Brief | null;
}) {
  const [row] = await getDb()
    .insert(projects)
    .values({
      name: input.name,
      location: input.location ?? "",
      sourceText: input.sourceText ?? "",
      brief: input.brief ?? null,
    })
    .returning({ id: projects.id });
  return row.id;
}

export async function getProject(id: string) {
  const [row] = await getDb()
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), isNull(projects.deletedAt)));
  return row ?? null;
}

export async function updateProject(
  id: string,
  patch: Partial<{ name: string; location: string; sourceText: string; brief: Brief | null }>
) {
  await getDb().update(projects).set(patch).where(eq(projects.id, id));
}

export async function hideProject(id: string) {
  await getDb().update(projects).set({ deletedAt: new Date() }).where(eq(projects.id, id));
}

// ---------- tekeningen ----------

const fileColumns = {
  id: projectFiles.id,
  name: projectFiles.name,
  kind: projectFiles.kind,
  source: projectFiles.source,
  meta: projectFiles.meta,
  createdAt: projectFiles.createdAt,
};

export async function listFiles(projectId: string) {
  return getDb()
    .select(fileColumns)
    .from(projectFiles)
    .where(and(eq(projectFiles.projectId, projectId), isNull(projectFiles.deletedAt)))
    .orderBy(asc(projectFiles.createdAt));
}

export async function insertFile(input: {
  projectId: string;
  name: string;
  kind: string;
  source: string;
  mime: string;
  data: Buffer;
  meta: DrawingMeta;
}) {
  const [row] = await getDb().insert(projectFiles).values(input).returning(fileColumns);
  return row;
}

export async function readFile(id: string) {
  const [row] = await getDb()
    .select({
      mime: projectFiles.mime,
      data: projectFiles.data,
      name: projectFiles.name,
      kind: projectFiles.kind,
      meta: projectFiles.meta,
      projectId: projectFiles.projectId,
    })
    .from(projectFiles)
    .where(eq(projectFiles.id, id));
  return row ?? null;
}

export async function updateFileKind(id: string, kind: string) {
  await getDb().update(projectFiles).set({ kind }).where(eq(projectFiles.id, id));
}

export async function hideFile(id: string) {
  await getDb().update(projectFiles).set({ deletedAt: new Date() }).where(eq(projectFiles.id, id));
}

// ---------- bibliotheek ----------

export type LibraryInput = {
  kind: string;
  name: string;
  category?: string;
  supplier?: string | null;
  description?: string;
  prompt?: string;
  sourceName?: string | null;
  sourceUrl?: string | null;
};

// Zonder de beelddata: die gaat via een eigen route.
const libraryColumns = {
  id: libraryItems.id,
  kind: libraryItems.kind,
  name: libraryItems.name,
  category: libraryItems.category,
  supplier: libraryItems.supplier,
  description: libraryItems.description,
  prompt: libraryItems.prompt,
  sourceName: libraryItems.sourceName,
  sourceUrl: libraryItems.sourceUrl,
  imageAt: libraryItems.imageAt,
};

export async function listLibrary() {
  return getDb()
    .select(libraryColumns)
    .from(libraryItems)
    .where(isNull(libraryItems.deletedAt))
    .orderBy(asc(libraryItems.kind), asc(libraryItems.category), asc(libraryItems.name));
}

export async function libraryByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return getDb().select(libraryColumns).from(libraryItems).where(inArray(libraryItems.id, ids));
}

export async function readLibraryImage(id: string) {
  const [row] = await getDb()
    .select({ mime: libraryItems.imageMime, data: libraryItems.imageData })
    .from(libraryItems)
    .where(eq(libraryItems.id, id));
  return row?.data && row.mime ? { mime: row.mime, data: row.data } : null;
}

/** Zet of wist (null) het voorbeeldbeeld; geeft de nieuwe versie terug. */
export async function setLibraryImage(id: string, image: { mime: string; data: Buffer } | null) {
  const imageAt = image ? new Date() : null;
  await getDb()
    .update(libraryItems)
    .set({ imageMime: image?.mime ?? null, imageData: image?.data ?? null, imageAt })
    .where(eq(libraryItems.id, id));
  return imageAt;
}

/** Nieuw item, of bijwerken als het id is meegegeven. */
export async function saveLibraryItem(input: LibraryInput & { id?: string }) {
  const values = {
    kind: input.kind,
    name: input.name,
    category: input.category ?? "",
    supplier: input.supplier || null,
    description: input.description ?? "",
    prompt: input.prompt ?? "",
    sourceName: input.sourceName || null,
    sourceUrl: input.sourceUrl || null,
  };
  const db = getDb();
  if (input.id) {
    await db.update(libraryItems).set(values).where(eq(libraryItems.id, input.id));
    return input.id;
  }
  const [row] = await db
    .insert(libraryItems)
    .values(values)
    // Bestond de naam al (ook verwijderd), dan komt het item terug met de nieuwe inhoud.
    .onConflictDoUpdate({
      target: [libraryItems.kind, libraryItems.name],
      set: { ...values, deletedAt: null },
    })
    .returning({ id: libraryItems.id });
  return row.id;
}

/** Voegt de startset toe; bestaande namen blijven ongemoeid. */
export async function seedLibrary(items: LibraryInput[]) {
  const rows = await getDb()
    .insert(libraryItems)
    .values(
      items.map((i) => ({
        kind: i.kind,
        name: i.name,
        category: i.category ?? "",
        supplier: i.supplier || null,
        description: i.description ?? "",
        prompt: i.prompt ?? "",
        sourceName: i.sourceName || null,
        sourceUrl: i.sourceUrl || null,
      }))
    )
    .onConflictDoNothing()
    .returning({ id: libraryItems.id });
  return rows.length;
}

export async function hideLibraryItem(id: string) {
  await getDb().update(libraryItems).set({ deletedAt: new Date() }).where(eq(libraryItems.id, id));
}

// ---------- ontwerpen ----------

const designColumns = {
  id: designs.id,
  phase: designs.phase,
  view: designs.view,
  conceptId: designs.conceptId,
  architectureId: designs.architectureId,
  materialIds: designs.materialIds,
  drawingId: designs.drawingId,
  parentId: designs.parentId,
  notes: designs.notes,
  createdAt: designs.createdAt,
};

export async function listDesigns(projectId: string) {
  return getDb()
    .select(designColumns)
    .from(designs)
    .where(and(eq(designs.projectId, projectId), isNull(designs.deletedAt)))
    .orderBy(desc(designs.createdAt));
}

export async function insertDesign(input: typeof designs.$inferInsert) {
  const [row] = await getDb().insert(designs).values(input).returning(designColumns);
  return row;
}

export async function readDesignImage(id: string) {
  const [row] = await getDb()
    .select({ mime: designs.mime, data: designs.data, projectId: designs.projectId })
    .from(designs)
    .where(eq(designs.id, id));
  return row ?? null;
}

export async function hideDesign(id: string) {
  await getDb().update(designs).set({ deletedAt: new Date() }).where(eq(designs.id, id));
}
