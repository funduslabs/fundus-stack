/**
 * @file `Then` steps that inspect what a role and a direct assignment hold
 * after the service migrated its database: the stored permission ids and
 * the permission SpiceDB derives from the relationships.
 */
import { spiceDbPermissionNameOf } from "@fundusstack/authz";
import { useDatabase } from "@fundusstack/testing";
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

Then(
  "{string} holds the permission {string} in tenant {string}",
  async function (this: PlatformWorld, subject: string, permission: string, alias: string) {
    const answer = await callTestSpiceDb(this.environment.spiceDb, {
      path: "/v1/permissions/check",
      body: {
        consistency: { fullyConsistent: true },
        resource: { objectType: "tenant", objectId: requireTenant(this, alias).id },
        permission: spiceDbPermissionNameOf(permission),
        subject: { object: { objectType: "user", objectId: rememberedIdOf(this, subject) } },
      },
    });
    equal(answer["permissionship"], "PERMISSIONSHIP_HAS_PERMISSION", `${subject} lacks ${permission}.`);
  },
);
