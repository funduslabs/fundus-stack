CREATE TABLE "platform"."oauth_application" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"client_name" text NOT NULL,
	"client_uri" text,
	"logo_uri" text,
	"redirect_uris" jsonb NOT NULL,
	"grant_types" jsonb NOT NULL,
	"token_endpoint_auth_method" text NOT NULL,
	"scope" text,
	"client_secret_hash" text,
	"software_id" text,
	"software_version" text,
	"status" text DEFAULT 'active' NOT NULL,
	"last_used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "oauth_application_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."oauth_authorization" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"session_id" text NOT NULL,
	"user_id" text NOT NULL,
	"application_id" text NOT NULL,
	"redirect_uri" text NOT NULL,
	"state" text,
	"code_challenge" text NOT NULL,
	"resource" text,
	"product" text,
	"claims" jsonb NOT NULL,
	"nonce" text,
	"authenticated_at" timestamp with time zone NOT NULL,
	"amr" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "oauth_authorization_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."oauth_authorization_code" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"code_hash" text NOT NULL,
	"grant_id" text NOT NULL,
	"redirect_uri" text NOT NULL,
	"code_challenge" text NOT NULL,
	"nonce" text,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "oauth_authorization_code_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."oauth_consent" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"user_id" text NOT NULL,
	"application_id" text NOT NULL,
	"product" text,
	"claims" jsonb NOT NULL,
	"authorized_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	CONSTRAINT "oauth_consent_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "oauth_consent_subject" UNIQUE NULLS NOT DISTINCT("tenant_id","user_id","application_id","product")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."oauth_grant" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"user_id" text NOT NULL,
	"application_id" text NOT NULL,
	"resource" text,
	"product" text,
	"claims" jsonb NOT NULL,
	"authenticated_at" timestamp with time zone NOT NULL,
	"amr" jsonb NOT NULL,
	"session_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoked_reason" text,
	CONSTRAINT "oauth_grant_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."oauth_token" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"token_hash" text NOT NULL,
	"grant_id" text NOT NULL,
	"kind" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"rotated_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "oauth_token_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ADD CONSTRAINT "oauth_authorization_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id","application_id") REFERENCES "platform"."oauth_application"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ADD CONSTRAINT "oauth_authorization_code_tenant_id_grant_id_oauth_grant_tenant_id_id_fk" FOREIGN KEY ("tenant_id","grant_id") REFERENCES "platform"."oauth_grant"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ADD CONSTRAINT "oauth_consent_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id","application_id") REFERENCES "platform"."oauth_application"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ADD CONSTRAINT "oauth_grant_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id","application_id") REFERENCES "platform"."oauth_application"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ADD CONSTRAINT "oauth_token_tenant_id_grant_id_oauth_grant_tenant_id_id_fk" FOREIGN KEY ("tenant_id","grant_id") REFERENCES "platform"."oauth_grant"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_authorization_code_hash" ON "platform"."oauth_authorization_code" USING btree ("tenant_id","code_hash");--> statement-breakpoint
CREATE INDEX "oauth_grant_user_application" ON "platform"."oauth_grant" USING btree ("tenant_id","user_id","application_id");--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_token_hash" ON "platform"."oauth_token" USING btree ("tenant_id","token_hash");--> statement-breakpoint
CREATE INDEX "oauth_token_grant" ON "platform"."oauth_token" USING btree ("tenant_id","grant_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_application" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_authorization" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_authorization_code" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_consent" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_grant" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_token" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));