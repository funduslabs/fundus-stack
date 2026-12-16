/**
 * @file Steps about the data keys of envelope encryption: one per tenant,
 * stored only wrapped, and wrapped again after a master key rotation.
 */
import { equal, notEqual } from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import { createFileKeyManagement } from "@fundusstack/secrets";
import { orThrow } from "../../../src/shared/secrets/secretsBridge.ts";
import { findFreePort, queryAsTenant, waitUntil } from "@fundusstack/testing";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { testMasterKeyFile } from "../../support/service/testMasterKeyFile.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

/** The wrapped data keys of a tenant. */
function wrappedKeysOf(world: PlatformWorld, alias: string): Promise<readonly string[]> {
  const tenantId = requireTenant(world, alias).id;
  return queryAsTenant({ url: applicationUrl(world), tenantId }, async (transaction) => {
    const rows = await transaction<
      { wrappedKey: string }[]
    >`select wrapped_key as "wrappedKey" from platform.data_key`;
    return rows.map((row) => row.wrappedKey);
  });
}

Then(
  "the tenants {string} each have a data key of their own",
  async function (this: PlatformWorld, list: string) {
    const keyManagement = orThrow(
      createFileKeyManagement({ active: "test", keys: { test: testMasterKeyFile() } }),
    );
    const plain = new Set<string>();
    for (const alias of list.split(", ")) {
      const wrappedKeys = await wrappedKeysOf(this, alias);
      equal(wrappedKeys.length, 1);
      const owner = requireTenant(this, alias).id;
      const key = orThrow(await keyManagement.unwrapDataKey({ wrappedKey: wrappedKeys[0] ?? "", owner }));
      plain.add(key.toString("base64"));
    }
    equal(plain.size, list.split(", ").length);
  },
);

Given(
  "a data key of tenant {string} wrapped with the current master key",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const keyManagement = orThrow(
      createFileKeyManagement({ active: "test", keys: { test: testMasterKeyFile() } }),
    );
    const wrapped = orThrow(await keyManagement.wrapDataKey({ dataKey: randomBytes(32), owner: tenantId }));
    this.values.set(`${alias}.wrappedKey`, wrapped);
    await queryAsTenant(
      { url: applicationUrl(this), tenantId },
      (transaction) =>
        transaction`insert into platform.data_key (tenant_id, version, wrapped_key, created_at)
          values (${tenantId}, 1, ${wrapped}, now())`,
    );
  },
);

When(
  "a replica starts on that database with a new active master key",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const name = `master-key-${this.scenarioId}`;
    const keys = { test: testMasterKeyFile(), next: testMasterKeyFile("next") };
    await startReplica(this, {
      name,
      port: await findFreePort(),
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        ...(this.database === undefined ? {} : { database: this.database }),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: { path: ["platform", "keyManagement"], value: { type: "file", active: "next", keys } },
      }),
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
    });
  },
);

Then(
  "the data key of tenant {string} is wrapped with the new master key",
  { timeout: 30_000 },
  async function (this: PlatformWorld, alias: string) {
    const wrapped = await waitUntil(
      async () => (await wrappedKeysOf(this, alias)).find((key) => key.startsWith("v1.next.")),
      { timeoutMs: 20_000, description: "the data key wrapped with the new master key" },
    );
    notEqual(wrapped, this.values.get(`${alias}.wrappedKey`));
  },
);
