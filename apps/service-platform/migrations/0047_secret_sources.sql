CREATE TABLE "platform"."secrets_source" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"is_mtls_enabled" boolean DEFAULT false NOT NULL,
	"configuration_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_source_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_source" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_source" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ALTER COLUMN "secret_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ADD COLUMN "entry_path" text;--> statement-breakpoint
ALTER TABLE "platform"."secrets_binding" ADD COLUMN "entry_name" text;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" ADD COLUMN "source_id" uuid;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" ADD COLUMN "source_path" text;--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_source_slug" ON "platform"."secrets_source" USING btree ("tenant_id","slug");--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" ADD CONSTRAINT "secrets_folder_tenant_id_source_id_secrets_source_tenant_id_id_fk" FOREIGN KEY ("tenant_id","source_id") REFERENCES "platform"."secrets_source"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_binding_source_use" ON "platform"."secrets_binding" USING btree ("tenant_id","consumer","object","declared_name","folder_id","entry_path","entry_name") WHERE "platform"."secrets_binding"."secret_id" is null;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_source" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);