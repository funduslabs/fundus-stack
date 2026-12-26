/**
 * @file The steps of the contract features of `@fundusstack/testing-sdk` that read the database directly
 * (`dataIsolation`), which the platform runs as database tests: the options of the service tests and the schema
 * `platform` with its global tables.
 */
import { defineDatabaseContractSteps } from "@fundusstack/testing-sdk/contract";
import { type IExchangeWorld } from "@fundusstack/testing-sdk/steps";
import { platformContractOptions } from "../../support/contract/platformContractOptions.ts";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The world of a contract step, which is the platform's. */
const platformWorldOf = (world: IExchangeWorld): PlatformWorld => world as PlatformWorld;

defineDatabaseContractSteps({
  ...platformContractOptions,
  database: (world) => ({
    url: superuserUrl(platformWorldOf(world)),
    applicationUrl: applicationUrl(platformWorldOf(world)),
    schema: "platform",
    globalTables: [
      "__drizzle_migrations",
      "registry_product",
      "signing_key",
      "tenancy_deletion_marker",
      "tenancy_tenant",
    ],
  }),
});
