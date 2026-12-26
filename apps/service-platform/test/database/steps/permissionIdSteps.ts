/**
 * @file `Then` steps that inspect what a role and a direct assignment hold
 * after the service migrated its database: the stored permission ids, the
 * relationship writes queued in the outbox and the permission SpiceDB
 * derives from the relationships.
 */
import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { deepStrictEqual, equal } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { callTestSpiceDb } from "../../support/spiceDb/callTestSpiceDb.ts";

/** The id of a subject or role the scenario remembered as `{<alias>.id}`. */
function rememberedIdOf(world: PlatformWorld, alias: string): string {
  const id = world.values.get(`${alias}.id`);
  if (id === undefined) throw new Error(`The scenario remembered no id of "${alias}".`);
  return id;
}

Then(
  "the role {string} of tenant {string} holds only the permission {string}",
  async function (this: PlatformWorld, role: string, alias: string, permission: string) {
    const tenantId = requireTenant(this, alias).id;
    const roleId = rememberedIdOf(this, role);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { permissionId: string }[]
        >`select permission_id as "permissionId" from platform.access_role_permission where tenant_id = ${tenantId} and role_id = ${roleId}`,
    );
    deepStrictEqual(
      rows.map((row) => row.permissionId),
      [permission],
    );
  },
);

Then(
  "tenant {string} gives {string} directly only the permission {string}",
  async function (this: PlatformWorld, alias: string, assignee: string, permission: string) {
    const tenantId = requireTenant(this, alias).id;
    const assigneeId = rememberedIdOf(this, assignee);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { targetId: string }[]
        >`select target_id as "targetId" from platform.access_assignment where tenant_id = ${tenantId} and kind = 'permission' and subject_id = ${assigneeId}`,
    );
    deepStrictEqual(
      rows.map((row) => row.targetId),
      [permission],
    );
  },
);

/** Whether SpiceDB derives the permission in the tenant for the user now. */
async function holdsPermission(
  world: PlatformWorld,
  input: { readonly subject: string; readonly permission: string; readonly alias: string },
): Promise<boolean> {
  const answer = await callTestSpiceDb(world.environment.spiceDb, {
    path: "/v1/permissions/check",
    body: {
      consistency: { fullyConsistent: true },
      resource: { objectType: "tenant", objectId: requireTenant(world, input.alias).id },
      permission: spiceDbPermissionNameOf(input.permission),
      subject: { object: { objectType: "user", objectId: rememberedIdOf(world, input.subject) } },
    },
  });
  return answer["permissionship"] === "PERMISSIONSHIP_HAS_PERMISSION";
}

Then(
  "{string} holds the permission {string} in tenant {string}",
  async function (this: PlatformWorld, subject: string, permission: string, alias: string) {
    // Relationships queued in the outbox reach SpiceDB once the dispatcher wrote them.
    await waitUntil(async () => (await holdsPermission(this, { subject, permission, alias })) || undefined, {
      timeoutMs: 10_000,
      intervalMs: 200,
      description: `${subject} to hold ${permission}`,
    });
  },
);

Then(
  "{string} does not hold the permission {string} in tenant {string}",
  async function (this: PlatformWorld, subject: string, permission: string, alias: string) {
    // A replica is ready only once the queued relationships are written.
    equal(await holdsPermission(this, { subject, permission, alias }), false);
  },
);

Then(
  "the built-in admin role of tenant {string} holds the permissions {string}",
  async function (this: PlatformWorld, alias: string, permissions: string) {
    const tenantId = requireTenant(this, alias).id;
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { permissionId: string }[]
        >`select permission.permission_id as "permissionId" from platform.access_role_permission as permission join platform.access_role as role on role.tenant_id = permission.tenant_id and role.id = permission.role_id where role.tenant_id = ${tenantId} and role.built_in = 'admin' order by permission.permission_id`,
    );
    deepStrictEqual(
      rows.map((row) => row.permissionId),
      permissions.split(",").map((permission) => permission.trim()),
    );
  },
);

Then(
  "the outbox of tenant {string} holds no relationship write of the permission {string}",
  async function (this: PlatformWorld, alias: string, permission: string) {
    const tenantId = requireTenant(this, alias).id;
    const relation = `%"relation": "${spiceDbPermissionNameOf(permission)}"%`;
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`select 1 from platform.outbox_message where tenant_id = ${tenantId} and payload->>'kind' = 'relationshipWrite' and payload::text like ${relation}`,
    );
    equal(rows.length, 0, `The outbox of ${alias} holds relationship writes of ${permission}.`);
  },
);
