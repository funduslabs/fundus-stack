/**
 * @file `Given` steps that prepare the scenario's database as an earlier
 * version of the service left it: migrated up to a given migration, with
 * rows written in the format of that version and their SpiceDB
 * relationships, so that a replica started on it applies the rest.
 */
import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { postgresUrl, useDatabase } from "@fundusstack/testing-sdk/environment";
import { ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { migrateDatabaseUpTo } from "../../support/database/migrateDatabaseUpTo.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

Given("the database is migrated up to {string}", async function (this: PlatformWorld, tag: string) {
  const { postgres, runDirectory } = this.environment;
  ok(
    this.database !== undefined,
    "Only the scenario's own database is migrated: add Given an empty database.",
  );
  await migrateDatabaseUpTo({
    ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner, database: this.database }),
    tag,
    directory: runDirectory,
  });
});

/** The id of a subject of the scenario's database, created on first use and remembered as `{<alias>.id}`. */
function subjectIdOf(world: PlatformWorld, alias: string): string {
  const known = world.values.get(`${alias}.id`);
  if (known !== undefined) return known;
  const id = createUuidV7();
  world.values.set(`${alias}.id`, id);
  return id;
}

Given(
  "the database has the tenant {string} with the product {string} enabled and the members {string}",
  async function (this: PlatformWorld, alias: string, product: string, members: string) {
    const id = createUuidV7();
    const slug = `${alias}-${this.scenarioId}`;
    const host = `${slug}.platform.test`;
    this.tenants.set(alias, { id, alias, slug, host });
    this.values.set(`${alias}.id`, id);
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`insert into platform.tenancy_tenant (id, slug, host, name) values (${id}, ${slug}, ${host}, ${alias})`;
      await sql`insert into platform.registry_enabled_product (tenant_id, product) values (${id}, ${product})`;
    });
    const memberIds = members.split(",").map((member) => subjectIdOf(this, member.trim()));
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [
        `tenant:${id}#enabled_${spiceDbPermissionNameOf(product)}@product:${product}`,
        ...memberIds.map((memberId) => `tenant:${id}#member@user:${memberId}`),
      ],
    });
  },
);

Given(
  "the role {string} of tenant {string} holds the permission {string} and is given to {string}",
  async function (this: PlatformWorld, role: string, alias: string, permission: string, assignee: string) {
    const tenantId = requireTenant(this, alias).id;
    const roleId = subjectIdOf(this, role);
    const assigneeId = subjectIdOf(this, assignee);
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`insert into platform.access_role (tenant_id, id, name) values (${tenantId}, ${roleId}, ${role})`;
      await sql`insert into platform.access_role_permission (tenant_id, role_id, permission_id) values (${tenantId}, ${roleId}, ${permission})`;
      await sql`insert into platform.access_assignment (tenant_id, kind, target_id, subject_type, subject_id) values (${tenantId}, 'role', ${roleId}, 'user', ${assigneeId})`;
    });
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [
        `role:${roleId}#tenant@tenant:${tenantId}`,
        `tenant:${tenantId}#role@role:${roleId}`,
        `role:${roleId}#${spiceDbPermissionNameOf(permission)}@user:*`,
        `role:${roleId}#${spiceDbPermissionNameOf(permission)}@service_account:*`,
        `role:${roleId}#assignee@user:${assigneeId}`,
      ],
    });
  },
);

Given(
  "tenant {string} gave the permission {string} to {string} directly",
  async function (this: PlatformWorld, alias: string, permission: string, assignee: string) {
    const tenantId = requireTenant(this, alias).id;
    const assigneeId = subjectIdOf(this, assignee);
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`insert into platform.access_assignment (tenant_id, kind, target_id, subject_type, subject_id) values (${tenantId}, 'permission', ${permission}, 'user', ${assigneeId})`,
    );
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [
        `tenant:${tenantId}#assigned_${spiceDbPermissionNameOf(permission)}@user:${assigneeId}`,
      ],
    });
  },
);

Given(
  "the database has the tenant {string} whose built-in admin role holds {string} and is given to {string}",
  async function (this: PlatformWorld, alias: string, permission: string, assignee: string) {
    const tenantId = createUuidV7();
    const slug = `${alias}-${this.scenarioId}`;
    const host = `${slug}.platform.test`;
    this.tenants.set(alias, { id: tenantId, alias, slug, host });
    this.values.set(`${alias}.id`, tenantId);
    const roleId = createUuidV7();
    const assigneeId = subjectIdOf(this, assignee);
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`insert into platform.tenancy_tenant (id, slug, host, name) values (${tenantId}, ${slug}, ${host}, ${alias})`;
      await sql`insert into platform.access_role (tenant_id, id, name, built_in) values (${tenantId}, ${roleId}, 'Admin', 'admin')`;
      await sql`insert into platform.access_role_permission (tenant_id, role_id, permission_id) values (${tenantId}, ${roleId}, ${permission})`;
      await sql`insert into platform.access_assignment (tenant_id, kind, target_id, subject_type, subject_id) values (${tenantId}, 'role', ${roleId}, 'user', ${assigneeId})`;
    });
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [
        `tenant:${tenantId}#member@user:${assigneeId}`,
        `role:${roleId}#tenant@tenant:${tenantId}`,
        `tenant:${tenantId}#role@role:${roleId}`,
        `role:${roleId}#${spiceDbPermissionNameOf(permission)}@user:*`,
        `role:${roleId}#${spiceDbPermissionNameOf(permission)}@service_account:*`,
        `role:${roleId}#assignee@user:${assigneeId}`,
      ],
    });
  },
);
