-- Every statement may run again: the migration was once dated before the one it follows, so some databases
-- ran it and others skipped it.
CREATE TABLE IF NOT EXISTS "platform"."notifications_notification" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"event_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"title" jsonb NOT NULL,
	"body" jsonb NOT NULL,
	"read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notifications_notification_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."notifications_notification" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."notifications_notification" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "notifications_notification_event" ON "platform"."notifications_notification" USING btree ("tenant_id","user_id","event_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "notifications_notification_user" ON "platform"."notifications_notification" USING btree ("tenant_id","user_id","created_at");--> statement-breakpoint
DROP POLICY IF EXISTS "tenant_isolation" ON "platform"."notifications_notification";--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."notifications_notification" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);