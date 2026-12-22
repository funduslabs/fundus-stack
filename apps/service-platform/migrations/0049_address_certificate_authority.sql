CREATE TABLE "platform"."registry_address_certificate_authority" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"service" text NOT NULL,
	"origin" text NOT NULL,
	"certificate_authority" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_address_certificate_authority_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_address_certificate_authority" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_address_certificate_authority" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "registry_address_certificate_authority_origin" ON "platform"."registry_address_certificate_authority" USING btree ("tenant_id","origin");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_address_certificate_authority" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
