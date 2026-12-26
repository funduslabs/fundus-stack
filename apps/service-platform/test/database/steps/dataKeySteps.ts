/**
 * @file Database steps about the data keys of envelope encryption: one per
 * tenant, stored only wrapped.
 */
import { equal } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { createFileKeyManagement } from "@fundusstack/server-sdk/secrets";
import { orThrow } from "../../support/orThrow.ts";
import { queryAsTenant } from "@fundusstack/testing-sdk/environment";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { testMasterKeyFile } from "../../support/service/testMasterKeyFile.ts";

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
