CREATE TABLE "platform"."identity_external_identity" (
	"tenant_id" uuid NOT NULL,
	"identity_provider_id" uuid NOT NULL,
	"subject" text NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_external_identity_tenant_id_identity_provider_id_subject_pk" PRIMARY KEY("tenant_id","identity_provider_id","subject")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_external_identity" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_external_identity" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."identity_session" ADD COLUMN "identity_provider_id" uuid;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "method" text DEFAULT 'email_code' NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "identity_provider_id" uuid;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "state_hash" text;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "nonce" text;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "code_verifier" text;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ADD COLUMN "return_to" text;--> statement-breakpoint
ALTER TABLE "platform"."identity_external_identity" ADD CONSTRAINT "identity_external_identity_tenant_id_identity_provider_id_identity_identity_provider_tenant_id_id_fk" FOREIGN KEY ("tenant_id","identity_provider_id") REFERENCES "platform"."identity_identity_provider"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."identity_external_identity" ADD CONSTRAINT "identity_external_identity_tenant_id_user_id_directory_user_tenant_id_id_fk" FOREIGN KEY ("tenant_id","user_id") REFERENCES "platform"."directory_user"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "identity_external_identity_user" ON "platform"."identity_external_identity" USING btree ("tenant_id","user_id","identity_provider_id");--> statement-breakpoint
CREATE UNIQUE INDEX "identity_sign_in_state" ON "platform"."identity_sign_in" USING btree ("tenant_id","state_hash");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_external_identity" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);