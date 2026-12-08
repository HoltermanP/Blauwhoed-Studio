import {
  customType,
  index,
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
