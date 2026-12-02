CREATE TABLE "platform"."webhooks_product_delivery" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"product" text NOT NULL,
	"url" text NOT NULL,
	"event_source" text NOT NULL,
	"event_id" text NOT NULL,
	"event_type" text NOT NULL,
	"event" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"response_status" integer,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_attempt_at" timestamp with time zone,
	"next_attempt_at" timestamp with time zone DEFAULT now(),
	"locked_until" timestamp with time zone,
	"claim_token" text,
	"delivered_at" timestamp with time zone,
	CONSTRAINT "webhooks_product_delivery_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "webhooks_product_delivery_event" ON "platform"."webhooks_product_delivery" USING btree ("tenant_id","product","url","event_source","event_id");--> statement-breakpoint
CREATE INDEX "webhooks_product_delivery_due" ON "platform"."webhooks_product_delivery" USING btree ("next_attempt_at") WHERE next_attempt_at is not null;--> statement-breakpoint
CREATE INDEX "webhooks_product_delivery_created" ON "platform"."webhooks_product_delivery" USING btree ("created_at");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_product_delivery" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "webhook_worker" ON "platform"."webhooks_product_delivery" AS PERMISSIVE FOR ALL TO public USING (current_setting('app.webhook_worker', true) = 'on') WITH CHECK (current_setting('app.webhook_worker', true) = 'on');