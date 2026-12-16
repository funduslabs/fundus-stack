-- The deletion of tenants in two steps (`Data lifecycle.md`): the mark, the services the final deletion waits for,
-- and that a tenant was deleted, so `platform.setup` creates none in its place.
CREATE TABLE "platform"."tenancy_deletion_confirmation" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"service" text NOT NULL,
	"confirmed_at" timestamp with time zone,
	CONSTRAINT "tenancy_deletion_confirmation_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."tenancy_deletion_confirmation" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_deletion_confirmation" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."tenancy_deletion_marker" (
	"only_row" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"deleted_at" timestamp with time zone NOT NULL,
	CONSTRAINT "tenancy_deletion_marker_only_row" CHECK ("platform"."tenancy_deletion_marker"."only_row")
);
--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "marked_for_deletion_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "purge_due_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "tenancy_deletion_confirmation_service" ON "platform"."tenancy_deletion_confirmation" USING btree ("tenant_id","service");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."tenancy_deletion_confirmation" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);