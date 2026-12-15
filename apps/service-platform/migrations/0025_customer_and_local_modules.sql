-- The customer modules and the local modules of a tenant (`Module federation.md`): row-level security per tenant, forced like every tenant table.
CREATE TABLE "platform"."registry_customer_module" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"url" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_customer_module_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "registry_customer_module_slug_form" CHECK ("platform"."registry_customer_module"."slug" ~ '^x-[a-z0-9][a-z0-9-]{0,60}$')
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_module" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_module" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."registry_local_module" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"url" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_local_module_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "registry_local_module_slug_form" CHECK ("platform"."registry_local_module"."slug" ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$')
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_local_module" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_local_module" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "registry_customer_module_slug" ON "platform"."registry_customer_module" USING btree ("tenant_id","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "registry_local_module_user_slug" ON "platform"."registry_local_module" USING btree ("tenant_id","user_id","slug");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_customer_module" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_local_module" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);