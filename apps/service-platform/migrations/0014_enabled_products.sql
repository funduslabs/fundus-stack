-- Products are enabled per tenant instead of licensed: a product is either
-- enabled for a tenant or not, without plans, trials, limits or end dates.
-- Every license that gives access now (a trial that has not ended, an active
-- or cancelled license before its end) becomes an enabled product; every
-- other license is dropped with its table. The SpiceDB relation
-- `tenant#licensed_<namespace>` is replaced by `enabled_<namespace>` when the
-- platform writes its schema at the start. The licenses table forces
-- row-level security per tenant; the copy across tenants lifts it for this
-- transaction only, and the new table is created before it forces its own.
CREATE TABLE "platform"."registry_enabled_product" (
	"tenant_id" text NOT NULL,
	"product" text NOT NULL,
	"enabled_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_enabled_product_tenant_id_product_pk" PRIMARY KEY("tenant_id","product")
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_license" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
INSERT INTO "platform"."registry_enabled_product" ("tenant_id", "product", "enabled_at")
SELECT "tenant_id", "product", "created_at" FROM "platform"."registry_license"
WHERE ("status" = 'trial' AND ("trial_ends_at" IS NULL OR "trial_ends_at" > now()))
	OR ("status" IN ('active', 'cancelled') AND ("ends_at" IS NULL OR "ends_at" > now()));--> statement-breakpoint
ALTER TABLE "platform"."registry_enabled_product" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_enabled_product" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."registry_license" CASCADE;--> statement-breakpoint
DROP POLICY "license_sweeper" ON "platform"."registry_license" CASCADE;--> statement-breakpoint
DROP TABLE "platform"."registry_license" CASCADE;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_enabled_product" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
