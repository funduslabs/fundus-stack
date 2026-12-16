-- The certificate authority of each tenant (note "API gateway", section mTLS); its key is encrypted with the data key of the tenant.
CREATE TABLE "platform"."trust_tenant_authority" (
	"tenant_id" uuid NOT NULL,
	"generation" integer DEFAULT 1 NOT NULL,
	"certificate" text NOT NULL,
	"private_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trust_tenant_authority_tenant_id_generation_pk" PRIMARY KEY("tenant_id","generation")
);
--> statement-breakpoint
ALTER TABLE "platform"."trust_tenant_authority" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."trust_tenant_authority" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."trust_tenant_authority" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
