CREATE TABLE "platform"."tenancy_logo" (
	"tenant_id" uuid NOT NULL,
	"kind" text DEFAULT 'main' NOT NULL,
	"image" bytea NOT NULL,
	"background" text NOT NULL,
	CONSTRAINT "tenancy_logo_tenant_id_kind_pk" PRIMARY KEY("tenant_id","kind")
);
--> statement-breakpoint
ALTER TABLE "platform"."tenancy_logo" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_logo" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."tenancy_logo" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);