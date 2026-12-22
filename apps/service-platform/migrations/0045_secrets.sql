CREATE TABLE "platform"."secrets_folder" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"parent_id" uuid,
	"path" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_folder_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."secrets_folder_grant" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"folder_id" uuid NOT NULL,
	"right" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"include_subteams" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_folder_grant_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder_grant" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder_grant" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."secrets_hmac_key" (
	"tenant_id" uuid NOT NULL,
	"generation" integer DEFAULT 1 NOT NULL,
	"key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_hmac_key_tenant_id_generation_pk" PRIMARY KEY("tenant_id","generation")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_hmac_key" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_hmac_key" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."secrets_secret" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"folder_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"value" text NOT NULL,
	"data_key" text NOT NULL,
	"value_hmac" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secrets_secret_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."secrets_secret" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_secret" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder" ADD CONSTRAINT "secrets_folder_tenant_id_parent_id_secrets_folder_tenant_id_id_fk" FOREIGN KEY ("tenant_id","parent_id") REFERENCES "platform"."secrets_folder"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."secrets_folder_grant" ADD CONSTRAINT "secrets_folder_grant_tenant_id_folder_id_secrets_folder_tenant_id_id_fk" FOREIGN KEY ("tenant_id","folder_id") REFERENCES "platform"."secrets_folder"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform"."secrets_secret" ADD CONSTRAINT "secrets_secret_tenant_id_folder_id_secrets_folder_tenant_id_id_fk" FOREIGN KEY ("tenant_id","folder_id") REFERENCES "platform"."secrets_folder"("tenant_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_folder_path" ON "platform"."secrets_folder" USING btree ("tenant_id","path");--> statement-breakpoint
CREATE INDEX "secrets_folder_parent" ON "platform"."secrets_folder" USING btree ("tenant_id","parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_folder_grant_right" ON "platform"."secrets_folder_grant" USING btree ("tenant_id","folder_id","right","subject_type","subject_id");--> statement-breakpoint
CREATE INDEX "secrets_folder_grant_subject" ON "platform"."secrets_folder_grant" USING btree ("tenant_id","subject_type","subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "secrets_secret_name" ON "platform"."secrets_secret" USING btree ("tenant_id","folder_id","name");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_folder" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_folder_grant" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_hmac_key" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."secrets_secret" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
-- The built-in `admin` role of every organization created before
-- `platform.manage_secrets` existed gets it, as a new
-- organization's does (`builtInRoleDefinitions`); an admin role that holds
-- it already is left alone. The relationships SpiceDB derives the
-- permission from, `role:<id>#platform_manage_secrets@user:*`
-- and `@service_account:*` (`toRolePermissionUpdates`), are queued in the
-- outbox like those of any role change, under the tenant's relationship
-- lock (`lockTenantRelationshipsStatement`), and the dispatcher writes them
-- to SpiceDB. The tables force row-level security per tenant; the backfill
-- across tenants lifts it for this transaction only, and writes the outbox
-- under the dispatcher's policy.
SELECT set_config('app.outbox_dispatcher', 'on', true);--> statement-breakpoint
ALTER TABLE "platform"."access_role" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
SELECT pg_advisory_xact_lock(hashtext('platform.outbox_message'), hashtext("tenant"."tenant_id"::text))
FROM (
  SELECT DISTINCT "role"."tenant_id"
  FROM "platform"."access_role" AS "role"
  WHERE "role"."built_in" = 'admin'
  ORDER BY "role"."tenant_id"
) AS "tenant";--> statement-breakpoint
INSERT INTO "platform"."outbox_message" ("tenant_id", "id", "payload")
SELECT "role"."tenant_id", gen_random_uuid(), jsonb_build_object(
  'kind', 'relationshipWrite',
  'updates', jsonb_build_array(
    jsonb_build_object('operation', 'touch', 'relationship', jsonb_build_object(
      'resource', jsonb_build_object('type', 'role', 'id', "role"."id"::text),
      'relation', 'platform_manage_secrets',
      'subject', jsonb_build_object('type', 'user', 'id', '*')
    )),
    jsonb_build_object('operation', 'touch', 'relationship', jsonb_build_object(
      'resource', jsonb_build_object('type', 'role', 'id', "role"."id"::text),
      'relation', 'platform_manage_secrets',
      'subject', jsonb_build_object('type', 'service_account', 'id', '*')
    ))
  )
)
FROM "platform"."access_role" AS "role"
WHERE "role"."built_in" = 'admin'
  AND NOT EXISTS (
    SELECT 1 FROM "platform"."access_role_permission" AS "permission"
    WHERE "permission"."tenant_id" = "role"."tenant_id"
      AND "permission"."role_id" = "role"."id"
      AND "permission"."permission_id" = 'platform.manage_secrets'
  );--> statement-breakpoint
INSERT INTO "platform"."access_role_permission" ("tenant_id", "role_id", "permission_id")
SELECT "role"."tenant_id", "role"."id", 'platform.manage_secrets'
FROM "platform"."access_role" AS "role"
WHERE "role"."built_in" = 'admin'
ON CONFLICT DO NOTHING;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
SELECT set_config('app.outbox_dispatcher', '', true);
