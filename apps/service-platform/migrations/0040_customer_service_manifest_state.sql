-- What the platform's last reading of each customer service's manifest gave, and the lease of the manifest worker that claims due services across tenants.
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest_state" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest_reason" text;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest_fetched_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest_checked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest_locked_until" timestamp with time zone;--> statement-breakpoint
CREATE POLICY "manifest_worker" ON "platform"."registry_customer_service" AS PERMISSIVE FOR ALL TO public USING (current_setting('app.manifest_worker', true) = 'on') WITH CHECK (current_setting('app.manifest_worker', true) = 'on');