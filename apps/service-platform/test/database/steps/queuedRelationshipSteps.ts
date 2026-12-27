/**
 * @file Steps of the relationship changes in the outbox of an installation
 * that an earlier version left: its database, its SpiceDB schema, a schema
 * SpiceDB refuses, and messages in backoff or given up (`dead`).
 */
import { composeSchema, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { findFreePort, postgresUrl, useDatabase } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { equal, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, Then, When } from "@cucumber/cucumber";
import { PLATFORM_PERMISSIONS } from "../../../src/constants/PLATFORM_PERMISSIONS.ts";
import { migrateDatabaseUpTo } from "../../support/database/migrateDatabaseUpTo.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { probeReadiness } from "../../support/service/probeReadiness.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";
import { callTestSpiceDb } from "../../support/spiceDb/callTestSpiceDb.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

/** A relation no version has, so that SpiceDB refuses every schema while a relationship uses it. */
const OBSOLETE_RELATION = "obsolete";

/** The relationship of the tenant that uses `OBSOLETE_RELATION`. */
function obsoleteRelationshipOf(world: PlatformWorld, alias: string): string {
  const { id } = requireTenant(world, alias);
  return `tenant:${id}#${OBSOLETE_RELATION}@user:${id}`;
}

/** The SpiceDB schema of the platform before the permission, whose own definitions (`secrets/…`) go with it. */
function schemaWithout(permission: string): string {
  const name = spiceDbPermissionNameOf(permission);
  return composeSchema({
    permissions: PLATFORM_PERMISSIONS.map(({ id }) => ({ id, namespace: "platform" })),
    products: [],
  })
    .replaceAll(/^definition secrets\/\w+ \{\n[\s\S]*?^\}$/gmu, "")
    .split("\n")
    .filter((line) => !line.includes(name))
    .join("\n");
}

/** Migrates the database of the scenario's fresh installation up to the migration. */
async function migrateInstallation(world: PlatformWorld, tag: string): Promise<void> {
  const { postgres, runDirectory } = world.environment;
  await migrateDatabaseUpTo({
    ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner }),
    tag,
    directory: runDirectory,
  });
}

Given(
  "that installation is of an earlier version, migrated up to {string} and without the permission {string}",
  async function (this: PlatformWorld, tag: string, permission: string) {
    ok(this.installation !== undefined, "An earlier version needs Given a fresh installation.");
    const { postgres, spiceDb } = this.installation;
    // The steps that prepare and inspect the data stores use those of the installation from now on.
    this.environment = { ...this.environment, postgres, spiceDb };
    await migrateInstallation(this, tag);
    await callTestSpiceDb(spiceDb, {
      path: "/v1/schema/write",
      body: { schema: schemaWithout(permission) },
    });
  },
);

Given("that installation is migrated up to {string}", async function (this: PlatformWorld, tag: string) {
  await migrateInstallation(this, tag);
});

Given(
  "a relationship of tenant {string} uses a relation the next schema lacks",
  async function (this: PlatformWorld, alias: string) {
    const { spiceDb } = this.environment;
    const { schemaText } = await callTestSpiceDb(spiceDb, { path: "/v1/schema/read", body: {} });
    await callTestSpiceDb(spiceDb, {
      path: "/v1/schema/write",
      body: {
        schema: String(schemaText).replace(
          "definition tenant {",
          `definition tenant {\n  relation ${OBSOLETE_RELATION}: user`,
        ),
      },
    });
    await writeTestRelationships(spiceDb, {
      operation: "touch",
      relationships: [obsoleteRelationshipOf(this, alias)],
    });
  },
);

When("that relationship of tenant {string} is deleted", async function (this: PlatformWorld, alias: string) {
  await writeTestRelationships(this.environment.spiceDb, {
    operation: "delete",
    relationships: [obsoleteRelationshipOf(this, alias)],
  });
});

When(
  "a replica that gives a message up after {int} attempts starts on that installation",
  { timeout: 60_000 },
  async function (this: PlatformWorld, maxAttempts: number) {
    const { environment } = this;
    const name = `replica-${this.scenarioId}-attempts`;
    await startReplica(this, {
      name,
      port: await findFreePort(),
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: { path: ["platform", "outbox", "maxAttempts"], value: maxAttempts },
      }),
      runDirectory: environment.runDirectory,
      network: environment.network,
    });
  },
);

When(
  "SpiceDB has refused the schema of the replica for {int} seconds",
  { timeout: 60_000 },
  async function (this: PlatformWorld, seconds: number) {
    const replica = this.replicas.at(-1);
    ok(replica !== undefined, "The scenario started no replica.");
    await waitUntil(
      () =>
        readFileSync(replica.logFile, "utf8").includes('"step":"SpiceDB schema and products"') || undefined,
      { timeoutMs: 30_000, description: "SpiceDB to refuse the schema" },
    );
    await sleep(seconds * 1000);
    ok(!(await probeReadiness(replica.port)), "The replica is ready although SpiceDB refuses its schema.");
  },
);

Given(
  "the outbox of tenant {string} tries its relationship changes again in {int} minutes",
  async function (this: PlatformWorld, alias: string, minutes: number) {
    const { id } = requireTenant(this, alias);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`update platform.outbox_message set attempts = 8, available_at = now() + ${minutes}::integer * interval '1 minute' where tenant_id = ${id} and payload->>'kind' = 'relationshipWrite' returning id`,
    );
    equal(rows.length, 1);
  },
);

Given("the outbox gave up the relationship changes of every tenant", async function (this: PlatformWorld) {
  const rows = await useDatabase(
    superuserUrl(this),
    (sql) =>
      sql`update platform.outbox_message set attempts = 10, status = 'dead' where payload->>'kind' = 'relationshipWrite' returning id`,
  );
  equal(rows.length, this.tenants.size);
});

/** Takes the permission from the built-in admin role in the database only; returns the id of the role. */
async function takeFromAdminRole(world: PlatformWorld, alias: string, permission: string): Promise<string> {
  const { id } = requireTenant(world, alias);
  const rows = await useDatabase(
    superuserUrl(world),
    (sql) =>
      sql<
        { roleId: string }[]
      >`delete from platform.access_role_permission as permission using platform.access_role as role where role.tenant_id = ${id} and role.built_in = 'admin' and permission.tenant_id = role.tenant_id and permission.role_id = role.id and permission.permission_id = ${permission} returning role.id as "roleId"`,
  );
  const roleId = rows[0]?.roleId;
  ok(roleId !== undefined, `The admin role of ${alias} does not hold ${permission}.`);
  return roleId;
}

Given(
  "the permission {string} was taken from the built-in admin role of tenant {string} since",
  async function (this: PlatformWorld, permission: string, alias: string) {
    await takeFromAdminRole(this, alias, permission);
  },
);

Given(
  "the outbox gave up taking the permission {string} from the built-in admin role of tenant {string}",
  async function (this: PlatformWorld, permission: string, alias: string) {
    const roleId = await takeFromAdminRole(this, alias, permission);
    const updates = ["user", "service_account"].map((type) => ({
      operation: "delete",
      relationship: {
        resource: { type: "role", id: roleId },
        relation: spiceDbPermissionNameOf(permission),
        subject: { type, id: "*" },
      },
    }));
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`insert into platform.outbox_message (tenant_id, id, payload, status, attempts) values (${requireTenant(this, alias).id}, ${createUuidV7()}, ${sql.json({ kind: "relationshipWrite", updates })}, 'dead', 10)`,
    );
  },
);

Then(
  "the outbox of tenant {string} holds {int} pending relationship change without an attempt",
  async function (this: PlatformWorld, alias: string, count: number) {
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`select 1 from platform.outbox_message where tenant_id = ${requireTenant(this, alias).id} and payload->>'kind' = 'relationshipWrite' and status = 'pending' and attempts = 0`,
    );
    equal(rows.length, count);
  },
);

Then(
  "the outbox of tenant {string} gave up no relationship change",
  async function (this: PlatformWorld, alias: string) {
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`select 1 from platform.outbox_message where tenant_id = ${requireTenant(this, alias).id} and status = 'dead'`,
    );
    equal(rows.length, 0);
  },
);
