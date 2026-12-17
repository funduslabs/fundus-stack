CREATE TABLE "platform"."identity_delegation" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"service" text NOT NULL,
	"receivers" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "identity_delegation_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "identity_delegation_subject" UNIQUE("tenant_id","user_id","service")
);
--> statement-breakpoint
ALTER TABLE "platform"."identity_delegation" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."identity_delegation" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "identity_delegation_service" ON "platform"."identity_delegation" USING btree ("tenant_id","service");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_delegation" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);