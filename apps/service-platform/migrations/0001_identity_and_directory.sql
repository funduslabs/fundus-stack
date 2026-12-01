CREATE TABLE "platform"."directory_invitation" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"email" text NOT NULL,
	"token_hash" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"roles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"invited_by" text,
	"user_id" text,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"accepted_at" timestamp with time zone,
	CONSTRAINT "directory_invitation_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."directory_invitation" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."directory_user" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"locale" text,
	"status" text DEFAULT 'active' NOT NULL,
	"break_glass" boolean DEFAULT false NOT NULL,
	"external_id" text,
	"managed_by" text,
	"last_sign_in_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "directory_user_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."directory_user" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_mfa_factor" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"subject_id" text NOT NULL,
	"name" text NOT NULL,
	"secret" text NOT NULL,
	"status" text NOT NULL,
	"last_used_counter" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"activated_at" timestamp with time zone,
	CONSTRAINT "identity_mfa_factor_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_mfa_factor" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."identity_mfa_factor" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_recovery_code" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"factor_id" text NOT NULL,
	"subject_id" text NOT NULL,
	"code_hash" text NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_recovery_code_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."identity_recovery_code" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_session" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"token_hash" text NOT NULL,
	"principal_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"email" text NOT NULL,
	"method" text NOT NULL,
	"mfa" boolean NOT NULL,
	"break_glass" boolean DEFAULT false NOT NULL,
	"authenticated_at" timestamp with time zone NOT NULL,
	"last_active_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"reauthentication_failures" integer DEFAULT 0 NOT NULL,
	"user_agent" text,
	"ip_address" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_session_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_session" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."identity_session" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_sign_in" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"principal_type" text NOT NULL,
	"email" text NOT NULL,
	"subject_id" text,
	"status" text NOT NULL,
	"code_hash" text,
	"attempts_remaining" integer NOT NULL,
	"resends_remaining" integer NOT NULL,
	"resend_available_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"interaction_hash" text NOT NULL,
	"pending_factor_id" text,
	"session_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_sign_in_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Added by hand: every tenant table forces row-level security, also for its owner (ADR G-0011 §7.4.3).
ALTER TABLE "platform"."identity_sign_in" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "default_locale" text DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "settings" jsonb DEFAULT '{"serviceAccounts":{"onOwnerDeactivated":"suspend"},"security":{"mfaRequired":false}}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ADD CONSTRAINT "identity_recovery_code_tenant_id_factor_id_identity_mfa_factor_tenant_id_id_fk" FOREIGN KEY ("tenant_id","factor_id") REFERENCES "platform"."identity_mfa_factor"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "directory_invitation_token" ON "platform"."directory_invitation" USING btree ("tenant_id","token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "directory_user_email" ON "platform"."directory_user" USING btree ("tenant_id","email");--> statement-breakpoint
CREATE INDEX "identity_mfa_factor_subject" ON "platform"."identity_mfa_factor" USING btree ("tenant_id","subject_id");--> statement-breakpoint
CREATE INDEX "identity_recovery_code_lookup" ON "platform"."identity_recovery_code" USING btree ("tenant_id","subject_id","code_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_session_token" ON "platform"."identity_session" USING btree ("tenant_id","token_hash");--> statement-breakpoint
CREATE INDEX "identity_session_subject" ON "platform"."identity_session" USING btree ("tenant_id","subject_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_invitation" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_user" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_mfa_factor" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_recovery_code" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_session" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_sign_in" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));