-- Edited: IF NOT EXISTS, because the migrator creates the schema for its own table first.
CREATE SCHEMA IF NOT EXISTS "platform";
--> statement-breakpoint
CREATE TABLE "platform"."outbox_message" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"available_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_until" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	CONSTRAINT "outbox_message_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."outbox_message" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."tenancy_tenant" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "outbox_message_pending" ON "platform"."outbox_message" USING btree ("available_at") WHERE status = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "tenancy_tenant_slug" ON "platform"."tenancy_tenant" USING btree ("slug");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."outbox_message" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "outbox_dispatcher" ON "platform"."outbox_message" AS PERMISSIVE FOR ALL TO public USING (current_setting('app.outbox_dispatcher', true) = 'on') WITH CHECK (current_setting('app.outbox_dispatcher', true) = 'on');