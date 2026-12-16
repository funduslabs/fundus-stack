-- The deletion of the data of a disabled product in two steps (`Data lifecycle.md`): the 30 days and the state of the
-- final deletion per tenant and product, and when operators were last reminded of a tenant marked for deletion.
CREATE TABLE "platform"."registry_product_deletion" (
	"tenant_id" uuid NOT NULL,
	"product" text NOT NULL,
	"id" uuid NOT NULL,
	"disabled_at" timestamp with time zone DEFAULT now() NOT NULL,
	"purge_due_at" timestamp with time zone,
	"confirmed_at" timestamp with time zone,
	"reminded_at" timestamp with time zone,
	CONSTRAINT "registry_product_deletion_tenant_id_product_pk" PRIMARY KEY("tenant_id","product")
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_product_deletion" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_product_deletion" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "deletion_reminded_at" timestamp with time zone;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_product_deletion" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "product_deletion_select" ON "platform"."registry_product_deletion" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.product_deletion', true) = 'on');