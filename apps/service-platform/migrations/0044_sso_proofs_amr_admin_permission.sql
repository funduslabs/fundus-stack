ALTER TABLE "platform"."identity_session" ADD COLUMN "amr" jsonb;--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" DROP COLUMN "nonce";--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" DROP COLUMN "code_verifier";--> statement-breakpoint
-- The built-in `admin` role of every organization created before
-- `platform.manage_identity_providers` existed gets it, as a new
-- organization's does (`builtInRoleDefinitions`); an admin role that holds
-- it already is left alone. The relationships SpiceDB derives the
-- permission from, `role:<id>#platform_manage_identity_providers@user:*`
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
      'relation', 'platform_manage_identity_providers',
      'subject', jsonb_build_object('type', 'user', 'id', '*')
    )),
    jsonb_build_object('operation', 'touch', 'relationship', jsonb_build_object(
      'resource', jsonb_build_object('type', 'role', 'id', "role"."id"::text),
      'relation', 'platform_manage_identity_providers',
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
      AND "permission"."permission_id" = 'platform.manage_identity_providers'
  );--> statement-breakpoint
INSERT INTO "platform"."access_role_permission" ("tenant_id", "role_id", "permission_id")
SELECT "role"."tenant_id", "role"."id", 'platform.manage_identity_providers'
FROM "platform"."access_role" AS "role"
WHERE "role"."built_in" = 'admin'
ON CONFLICT DO NOTHING;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_role" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
SELECT set_config('app.outbox_dispatcher', '', true);
