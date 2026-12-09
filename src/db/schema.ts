import {
  customType,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer | string }>({
  dataType: () => "bytea",
  toDriver: (value) => `\\x${value.toString("hex")}`,
  fromDriver: (value) =>
    typeof value === "string"
      ? Buffer.from(value.slice(2), "hex")
      : Buffer.from(value),
});

/** Elke generatie is een eigen rij; "Opnieuw" overschrijft niets. */
export const images = pgTable(
  "images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    prompt: text("prompt").notNull(),
    mime: text("mime").notNull(),
    data: bytea("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, precision: 3 })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    // Maakt opnieuw uploaden van hetzelfde beeld onschadelijk.
    uniqueIndex("images_key_created_at").on(t.key, t.createdAt),
    index("images_key").on(t.key),
  ]
);

/** Uit de projectomschrijving gehaalde gegevens; alles mag leeg zijn. */
export type Brief = {
  samenvatting: string;
  programma: string;
  aantalWoningen: number | null;
  woningtypen: string[];
  doelgroep: string;
  bouwlagen: string;
  buitenruimte: string;
  duurzaamheid: string;
  randvoorwaarden: string[];
};

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  location: text("location").notNull().default(""),
  /** De ruwe tekst van het aangeleverde omschrijvingsdocument. */
  sourceText: text("source_text").notNull().default(""),
  brief: jsonb("brief").$type<Brief>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export type DrawingMeta = {
  /** Afmetingen van de tekening in meters, alleen bekend bij DXF. */
  widthM?: number;
  heightM?: number;
  layers?: string[];
  page?: number;
};

/** Tekeningen en schetsen, altijd opgeslagen als afbeelding. */
export const projectFiles = pgTable(
  "project_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id),
    name: text("name").notNull(),
    kind: text("kind").notNull(), // schets | situatie | plattegrond | gevel | overig
    source: text("source").notNull(), // pdf | dxf | afbeelding
    mime: text("mime").notNull(),
    data: bytea("data").notNull(),
    meta: jsonb("meta").$type<DrawingMeta>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("project_files_project").on(t.projectId)]
);

export const libraryItems = pgTable(
  "library_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(), // concept | materiaal | architectuur
    name: text("name").notNull(),
    category: text("category").notNull().default(""),
    supplier: text("supplier"),
    description: text("description").notNull().default(""),
    /** Engelse beschrijving van het uiterlijk voor het beeldmodel. */
    prompt: text("prompt").notNull().default(""),
    sourceName: text("source_name"),
    sourceUrl: text("source_url"),
    /** Voorbeeldbeeld om op te kiezen; imageAt dient ook als versie voor de browsercache. */
    imageMime: text("image_mime"),
    imageData: bytea("image_data"),
    imageAt: timestamp("image_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("library_items_kind_name").on(t.kind, t.name)]
);

/** Eén gegenereerd ontwerpbeeld met de keuzes waaruit het is ontstaan. */
export const designs = pgTable(
  "designs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id),
    phase: text("phase").notNull(), // concept | vo | do
    view: text("view").notNull(),
    conceptId: uuid("concept_id"),
    architectureId: uuid("architecture_id"),
    materialIds: jsonb("material_ids").$type<string[]>().notNull().default([]),
    drawingId: uuid("drawing_id"),
    /** Het ontwerp uit een eerdere fase waarop dit voortbouwt. */
    parentId: uuid("parent_id"),
    notes: text("notes").notNull().default(""),
    prompt: text("prompt").notNull(),
    mime: text("mime").notNull(),
    data: bytea("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("designs_project").on(t.projectId)]
);
