CREATE TABLE "platform"."secrets_binding" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"folder_id" uuid NOT NULL,
	"secret_id" uuid NOT NULL,
	"consumer" text NOT NULL,
	"object" text DEFAULT '' NOT NULL,
	"declared_name" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_binding_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ADD CONSTRAINT "secrets_binding_tenant_id_folder_id_secrets_folder_tenant_id_id_fk" FOREIGN KEY ("tenant_id","folder_id") REFERENCES "platform"."secrets_folder"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ADD CONSTRAINT "secrets_binding_tenant_id_secret_id_secrets_secret_tenant_id_id_fk" FOREIGN KEY ("tenant_id","secret_id") REFERENCES "platform"."secrets_secret"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_binding_use" ON "platform"."secrets_binding" USING btree ("tenant_id","consumer","object","declared_name","secret_id");--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_binding_declared_name" ON "platform"."secrets_binding" USING btree ("tenant_id","consumer","declared_name") WHERE "platform"."secrets_binding"."declared_name" <> '';--> statement-breakpoint
CREATE INDEX "secrets_binding_secret" ON "platform"."secrets_binding" USING btree ("tenant_id","secret_id");--> statement-breakpoint
CREATE INDEX "secrets_binding_folder" ON "platform"."secrets_binding" USING btree ("tenant_id","folder_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_binding" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);