-- Events are recognised by the producer's `Idempotency-Key`, not by their id (`Webhooks and realtime.md`, Delivery (1)).
ALTER TABLE "platform"."events_received_event" RENAME COLUMN "product" TO "producer";--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
-- Until now the id of an event was its key. Rewriting the column reaches every row, which an `UPDATE` under forced row-level security would not.
ALTER TABLE "platform"."events_received_event" ALTER COLUMN "idempotency_key" SET DATA TYPE text USING "id"::text;--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" ALTER COLUMN "idempotency_key" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "events_received_event_idempotency_key" ON "platform"."events_received_event" USING btree ("tenant_id","producer","idempotency_key");--> statement-breakpoint
-- The service account that delivers the events of a customer service.
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "service_account_id" uuid;--> statement-breakpoint
CREATE UNIQUE INDEX "registry_customer_service_service_account" ON "platform"."registry_customer_service" USING btree ("tenant_id","service_account_id");
