CREATE TABLE "platform"."webhooks_delivery" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"subscription_id" text NOT NULL,
	"event_id" text NOT NULL,
	"event_type" text NOT NULL,
	"event" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"response_status" integer,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_attempt_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	CONSTRAINT "webhooks_delivery_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."webhooks_delivery" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."webhooks_subscription" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"url" text NOT NULL,
	"description" text,
	"event_types" jsonb NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"disabled_reason" text,
	"secret" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "webhooks_subscription_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."webhooks_subscription" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ADD COLUMN "mfa_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD CONSTRAINT "webhooks_delivery_tenant_id_subscription_id_webhooks_subscription_tenant_id_id_fk" FOREIGN KEY ("tenant_id","subscription_id") REFERENCES "platform"."webhooks_subscription"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "webhooks_delivery_event" ON "platform"."webhooks_delivery" USING btree ("tenant_id","subscription_id","event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "directory_user_external_id" ON "platform"."directory_user" USING btree ("tenant_id","external_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_delivery" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_subscription" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));