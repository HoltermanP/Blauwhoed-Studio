ALTER TABLE "library_items" ADD COLUMN "image_mime" text;--> statement-breakpoint
ALTER TABLE "library_items" ADD COLUMN "image_data" "bytea";--> statement-breakpoint
ALTER TABLE "library_items" ADD COLUMN "image_at" timestamp with time zone;