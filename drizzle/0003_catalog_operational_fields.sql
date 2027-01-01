ALTER TABLE "app"."products" ADD COLUMN "sale_price" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "status" text DEFAULT 'made_to_order' NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "production_lead_time_days" integer;--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "weight_grams" integer;--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "height_cm" numeric(8, 2);--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "width_cm" numeric(8, 2);--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "length_cm" numeric(8, 2);--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "legacy_store_id" text;--> statement-breakpoint
ALTER TABLE "app"."products" ADD COLUMN "legacy_url" text;--> statement-breakpoint
CREATE UNIQUE INDEX "products_legacy_store_id_unique" ON "app"."products" USING btree ("legacy_store_id");--> statement-breakpoint
CREATE UNIQUE INDEX "products_legacy_url_unique" ON "app"."products" USING btree ("legacy_url");--> statement-breakpoint
CREATE INDEX "products_status_idx" ON "app"."products" USING btree ("status");--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_sale_price_nonnegative" CHECK ("app"."products"."sale_price" IS NULL OR "app"."products"."sale_price" >= 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_sale_price_lte_price" CHECK ("app"."products"."sale_price" IS NULL OR "app"."products"."sale_price" <= "app"."products"."price");--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_status_valid" CHECK ("app"."products"."status" IN ('made_to_order', 'in_stock', 'inactive'));--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_production_lead_time_nonnegative" CHECK ("app"."products"."production_lead_time_days" IS NULL OR "app"."products"."production_lead_time_days" >= 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_weight_grams_positive" CHECK ("app"."products"."weight_grams" IS NULL OR "app"."products"."weight_grams" > 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_height_cm_positive" CHECK ("app"."products"."height_cm" IS NULL OR "app"."products"."height_cm" > 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_width_cm_positive" CHECK ("app"."products"."width_cm" IS NULL OR "app"."products"."width_cm" > 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_length_cm_positive" CHECK ("app"."products"."length_cm" IS NULL OR "app"."products"."length_cm" > 0);--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_legacy_store_id_not_blank" CHECK ("app"."products"."legacy_store_id" IS NULL OR btrim("app"."products"."legacy_store_id") <> '');--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_legacy_url_not_blank" CHECK ("app"."products"."legacy_url" IS NULL OR btrim("app"."products"."legacy_url") <> '');