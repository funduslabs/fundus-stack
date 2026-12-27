/**
 * @file Database test (policy 06 § 6.6) of `assertFeature`, with which the
 * platform refuses its own features in demos: it runs the function in a
 * transaction of the application role.
 */
import { createUuidV7, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { postgresUrl, useDatabase } from "@fundusstack/testing-sdk/environment";
import { drizzle } from "drizzle-orm/postgres-js";
import { deepEqual, equal } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { DEMO_FEATURES } from "../../../src/constants/DEMO_FEATURES.ts";
import type { ITenantTransaction } from "../../../src/interfaces/ITenantTransaction.ts";
import { assertFeature } from "../../../src/services/assertFeature.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The feature the scenarios ask for. */
const FEATURE = "add_webhooks";

/** Asks for the feature in a transaction of the tenant, as an operation of the platform does. */
function askFor(world: PlatformWorld, name: string, tenantId: string): Promise<IResult<void, IRequestError>> {
  equal(name, FEATURE);
  const { postgres } = world.environment;
  return useDatabase(postgresUrl({ endpoint: postgres, role: postgres.application }), (sql) =>
    drizzle({ client: sql }).transaction((database) => {
      const transaction = { tenantId, database } as unknown as ITenantTransaction;
      return assertFeature(transaction, { features: DEMO_FEATURES, name: FEATURE });
    }),
  );
}

/** The code a feature was refused with, `undefined` when it is allowed. */
function refusalOf(result: IResult<void, IRequestError>): string | undefined {
  return result.isOk ? undefined : result.error.code;
}

Then(
  "the platform allows the feature {string} in {string}",
  async function (this: PlatformWorld, name: string, alias: string) {
    deepEqual(await askFor(this, name, requireTenant(this, alias).id), { isOk: true, value: undefined });
  },
);

Then(
  "the platform refuses the feature {string} in {string} with {string}",
  async function (this: PlatformWorld, name: string, alias: string, code: string) {
    equal(refusalOf(await askFor(this, name, requireTenant(this, alias).id)), code);
  },
);

Then(
  "the platform refuses the feature {string} with {string} when the tenant's row is missing",
  async function (this: PlatformWorld, name: string, code: string) {
    equal(refusalOf(await askFor(this, name, createUuidV7())), code);
  },
);
