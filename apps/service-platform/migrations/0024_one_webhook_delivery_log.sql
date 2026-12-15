-- One delivery log for every webhook delivery (Webhooks and realtime, Delivery (2)): a delivery goes to a tenant
-- subscription or to an internal subscriber of the installation, which is named in the configuration. The deliveries
-- to the webhook subscribers of products move into webhooks_delivery under the slug of the product as subscriber name.
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "subscription_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD COLUMN "subscriber" text;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD COLUMN "claim_token" text;--> statement-breakpoint
INSERT INTO "platform"."webhooks_delivery" ("tenant_id", "id", "subscriber", "event_id", "event_type", "event", "status", "attempts", "response_status", "last_error", "created_at", "last_attempt_at", "next_attempt_at", "locked_until", "claim_token", "delivered_at")
SELECT "tenant_id", "id", "product", "event_id", "event_type", "event", "status", "attempts", "response_status", "last_error", "created_at", "last_attempt_at", "next_attempt_at", "locked_until", "claim_token", "delivered_at" FROM "platform"."webhooks_product_delivery" ON CONFLICT DO NOTHING;--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."webhooks_product_delivery" CASCADE;--> statement-breakpoint
DROP POLICY "webhook_worker" ON "platform"."webhooks_product_delivery" CASCADE;--> statement-breakpoint
DROP TABLE "platform"."webhooks_product_delivery" CASCADE;--> statement-breakpoint
CREATE UNIQUE INDEX "webhooks_delivery_subscriber_event" ON "platform"."webhooks_delivery" USING btree ("tenant_id","subscriber","event_id") WHERE subscriber is not null;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD CONSTRAINT "webhooks_delivery_one_target" CHECK ((subscription_id is null) <> (subscriber is null));
