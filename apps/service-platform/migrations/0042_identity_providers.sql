CREATE TABLE "platform"."identity_identity_provider" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"name" text NOT NULL,
	"issuer" text NOT NULL,
	"client_id" text NOT NULL,
	"client_secret" text NOT NULL,
	"client_secret_updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"scopes" jsonb NOT NULL,
	"email_domains" jsonb NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_identity_provider_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_identity_provider" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_identity_provider" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ALTER COLUMN "settings" SET DEFAULT '{"serviceAccounts":{"onOwnerDeactivated":"suspend"},"security":{"isMfaRequired":false,"isSsoEnforced":false,"isJustInTimeProvisioningEnabled":false}}'::jsonb;--> statement-breakpoint
-- Existing tenants get the new security settings switched off; a value already stored wins.
UPDATE "platform"."tenancy_tenant" SET "settings" = jsonb_set("settings", '{security}', '{"isSsoEnforced":false,"isJustInTimeProvisioningEnabled":false}'::jsonb || COALESCE("settings" -> 'security', '{}'::jsonb), true);--> statement-breakpoint
CREATE UNIQUE INDEX "identity_identity_provider_client" ON "platform"."identity_identity_provider" USING btree ("tenant_id","issuer","client_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_identity_provider" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);