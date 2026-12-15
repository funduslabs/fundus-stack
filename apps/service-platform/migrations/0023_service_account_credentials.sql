-- Service accounts sign in as OAuth clients (policy 09 § 9.2, § 9.3): client secrets and public keys, and the opaque
-- access tokens they get. The personal access tokens and API tokens are gone: row-level security per tenant, forced
-- like every tenant table.
CREATE TABLE "platform"."identity_service_account_credential" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"service_account_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"secret_hash" text,
	"public_key" jsonb,
	"last_used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_service_account_credential_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_service_account_credential" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_service_account_credential" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_service_account_token" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"service_account_id" uuid NOT NULL,
	"credential_id" uuid NOT NULL,
	"audience" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_service_account_token_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_service_account_token" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_service_account_token" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "platform"."identity_token" CASCADE;--> statement-breakpoint
CREATE UNIQUE INDEX "identity_service_account_credential_name" ON "platform"."identity_service_account_credential" USING btree ("tenant_id","service_account_id","name") WHERE "platform"."identity_service_account_credential"."revoked_at" is null;--> statement-breakpoint
CREATE INDEX "identity_service_account_credential_account" ON "platform"."identity_service_account_credential" USING btree ("tenant_id","service_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_service_account_token_hash" ON "platform"."identity_service_account_token" USING btree ("tenant_id","token_hash");--> statement-breakpoint
CREATE INDEX "identity_service_account_token_account" ON "platform"."identity_service_account_token" USING btree ("tenant_id","service_account_id");--> statement-breakpoint
CREATE INDEX "identity_service_account_token_credential" ON "platform"."identity_service_account_token" USING btree ("tenant_id","credential_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_service_account_credential" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_service_account_token" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
