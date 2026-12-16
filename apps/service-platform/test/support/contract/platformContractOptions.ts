import type { ApiOperation, ContractStepsInput, ExchangeWorld } from "@fundusstack/testing";
import { join } from "node:path";
import { recordApiCall } from "../recordApiCall.ts";
import { appDirectory } from "../appDirectory.ts";
import { coverageDirectory } from "../coverageDirectory.ts";
import { applicationUrl } from "../database/applicationUrl.ts";
import { superuserUrl } from "../database/superuserUrl.ts";
import { createTenantThroughApi } from "../identity/createTenantThroughApi.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";

/** Alias of the tenant the contract features call tenant operations on. */
const CONTRACT_TENANT = "contract";

/** The server URL of operations served on a tenant's host. */
const TENANT_HOST_SERVER = "https://{tenantHost}";

/** The world of a contract step, which is the platform's. */
const platformWorldOf = (world: ExchangeWorld): PlatformWorld => world as PlatformWorld;

/**
 * The options of the contract test suite of `@fundusstack/testing` for the
 * platform: operations served on a tenant host are called on the host of
 * a tenant the contract features create, all others on the operator address; the
 * schema `platform` with its global tables, the outbox and the internal
 * modules in `src/modules`.
 */
export const platformContractOptions: ContractStepsInput = {
  coverageDirectory,
  recordApiCall,
  prepare: async (world) => {
    const platform = platformWorldOf(world);
    const tenant = await createTenantThroughApi(platform.environment, {
      alias: CONTRACT_TENANT,
      slug: `${CONTRACT_TENANT}-${platform.scenarioId}`,
      ownerEmail: mailAddressOf(`${CONTRACT_TENANT}-owner`, platform.scenarioId),
      mfaRequired: false,
    });
    platform.tenants.set(CONTRACT_TENANT, tenant);
  },
  service: (world) => {
    const platform = platformWorldOf(world);
    const operatorAddress = `${testBaseHost}:${platform.environment.service.port}`;
    return {
      port: platform.environment.service.port,
      host: operatorAddress,
      hostOf: (operation: ApiOperation) =>
        operation.servers.includes(TENANT_HOST_SERVER)
          ? requireTenant(platform, CONTRACT_TENANT).host
          : operatorAddress,
    };
  },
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
  outbox: (world) => ({ url: superuserUrl(platformWorldOf(world)), table: "platform.outbox_message" }),
  modules: { directory: join(appDirectory, "src", "modules") },
};
