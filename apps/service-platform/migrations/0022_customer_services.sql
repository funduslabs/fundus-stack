-- The customer services of a tenant (`Customer services.md`): row-level security per tenant, forced like every tenant table.
CREATE TABLE "platform"."registry_customer_service" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"slug" text NOT NULL,
	"url" text NOT NULL,
	"certificate_authority" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_customer_service_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "registry_customer_service_slug_form" CHECK ("platform"."registry_customer_service"."slug" ~ '^x-[a-z0-9][a-z0-9-]{0,60}$')
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "registry_customer_service_slug" ON "platform"."registry_customer_service" USING btree ("tenant_id","slug");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_customer_service" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);