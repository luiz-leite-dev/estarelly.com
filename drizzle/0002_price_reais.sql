ALTER TABLE "app"."products" RENAME COLUMN "price_cents" TO "price";--> statement-breakpoint
ALTER TABLE "app"."products" ALTER COLUMN "price" TYPE numeric(12, 2) USING "price" / 100.0;--> statement-breakpoint
ALTER TABLE "app"."products" DROP CONSTRAINT "products_price_cents_nonnegative";--> statement-breakpoint
ALTER TABLE "app"."products" ADD CONSTRAINT "products_price_nonnegative" CHECK ("app"."products"."price" >= 0);
