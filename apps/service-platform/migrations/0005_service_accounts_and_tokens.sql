CREATE TABLE "platform"."directory_service_account" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"owner_id" text NOT NULL,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "directory_service_account_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."identity_token" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"token_hash" text NOT NULL,
	"principal_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"name" text NOT NULL,
	"expires_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_token_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_token" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_token" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ADD CONSTRAINT "directory_service_account_tenant_id_owner_id_directory_user_tenant_id_id_fk" FOREIGN KEY ("tenant_id","owner_id") REFERENCES "platform"."directory_user"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "directory_service_account_name" ON "platform"."directory_service_account" USING btree ("tenant_id","name");--> statement-breakpoint
CREATE INDEX "directory_service_account_owner" ON "platform"."directory_service_account" USING btree ("tenant_id","owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_token_hash" ON "platform"."identity_token" USING btree ("tenant_id","token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_token_name" ON "platform"."identity_token" USING btree ("tenant_id","subject_id","name") WHERE "platform"."identity_token"."revoked_at" is null;--> statement-breakpoint
CREATE INDEX "identity_token_subject" ON "platform"."identity_token" USING btree ("tenant_id","subject_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_service_account" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_token" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));