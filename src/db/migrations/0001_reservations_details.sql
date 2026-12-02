ALTER TABLE "reservations" ADD COLUMN IF NOT EXISTS "customer_name" text NOT NULL DEFAULT 'Customer';
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN IF NOT EXISTS "customer_email" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN IF NOT EXISTS "customer_phone" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN IF NOT EXISTS "provider_reference" text;
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN IF NOT EXISTS "notes" text;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "reservations_customer_email_idx" ON "reservations" USING btree ("customer_email");

