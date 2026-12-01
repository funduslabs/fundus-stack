DROP INDEX "platform"."webhooks_delivery_event";--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD COLUMN "redelivery_of" text;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD COLUMN "next_attempt_at" timestamp with time zone DEFAULT now();--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD COLUMN "locked_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ADD COLUMN "previous_secret" text;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ADD COLUMN "previous_secret_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ADD COLUMN "consecutive_failures" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "webhooks_delivery_due" ON "platform"."webhooks_delivery" USING btree ("next_attempt_at") WHERE next_attempt_at is not null;--> statement-breakpoint
CREATE INDEX "webhooks_delivery_created" ON "platform"."webhooks_delivery" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "webhooks_delivery_event" ON "platform"."webhooks_delivery" USING btree ("tenant_id","subscription_id","event_id") WHERE redelivery_of is null;--> statement-breakpoint
CREATE POLICY "webhook_worker" ON "platform"."webhooks_delivery" AS PERMISSIVE FOR ALL TO public USING (current_setting('app.webhook_worker', true) = 'on') WITH CHECK (current_setting('app.webhook_worker', true) = 'on');--> statement-breakpoint
UPDATE "platform"."webhooks_delivery" SET "status" = 'succeeded', "next_attempt_at" = NULL WHERE "status" = 'delivered';--> statement-breakpoint
UPDATE "platform"."webhooks_delivery" SET "status" = 'failed' WHERE "status" = 'failing';
