import { type IApiOperation } from "@fundusstack/testing-sdk/coverage";
import { type IContractService, type IContractSteps } from "@fundusstack/testing-sdk/contract";
import { type IExchangeWorld, readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { recordApiCall } from "../recordApiCall.ts";
import { coverageDirectory } from "../coverageDirectory.ts";
import { requestDemoToken } from "../demos/requestDemoToken.ts";
import { sendTlsRequest } from "../http/sendTlsRequest.ts";
import { createTestClient } from "../createTestClient.ts";
import { createTenantThroughApi } from "../identity/createTenantThroughApi.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";

/** Alias of the tenant the contract features call tenant operations on. */
const CONTRACT_TENANT = "contract";

/** The server URL of operations served on a tenant's host. */
const TENANT_HOST_SERVER = "https://{tenantHost}";

/** The server URL of operations served only at the internal address. */
const INTERNAL_HOST_SERVER = "https://{internalHost}";

/** The world of a contract step, which is the platform's. */
const platformWorldOf = (world: IExchangeWorld): PlatformWorld => world as PlatformWorld;

/** How a scenario whose platform has an internal address calls it, and the token its operations accept there. */
function internalServiceOf(world: PlatformWorld): Pick<IContractService, "send" | "validToken"> {
  const { internalTls } = world;
  if (internalTls === undefined) return {};
  const { certificates, platformPort } = internalTls;
  return {
    send: async ({ method, path, headers }) => {
      const exchange = await sendTlsRequest({
        port: platformPort,
        method,
        path,
        ...(headers === undefined ? {} : { headers }),
        authorityFile: certificates.authorityFile,
        client: certificates.gateway,
      });
      return exchange.response;
    },
    validToken: async () => {
      const { response } = await requestDemoToken(world, {});
      return String(readJsonPointer(response.json, "/access_token"));
    },
  };
}

/**
 * The options of the contract test suite of `@fundusstack/testing-sdk` for the
 * platform: operations served on a tenant host are called on the host of
 * a tenant the contract features create, all others on the operator
 * address. The operations for demos are called only by a scenario whose
 * platform has an internal address, and there only they. They name no data store: the database contract steps add the
 * schema (`test/database/steps/contractDatabaseSteps.ts`).
 */
export const platformContractOptions: IContractSteps = {
  coverageDirectory,
  recordApiCall,
  // Every test client has an address of its own; the gateway limits the requests of each.
  requestHeaders: () => ({ "x-forwarded-for": createTestClient().clientAddress }),
  prepare: async (world) => {
    const platform = platformWorldOf(world);
    const tenant = await createTenantThroughApi(platform.environment, {
      alias: CONTRACT_TENANT,
      slug: `${CONTRACT_TENANT}-${platform.scenarioId}`,
      ownerEmail: mailAddressOf(`${CONTRACT_TENANT}-owner`, platform.scenarioId),
      isMfaRequired: false,
    });
    platform.tenants.set(CONTRACT_TENANT, tenant);
  },
  service: (world) => {
    const platform = platformWorldOf(world);
    const operatorAddress = `${testBaseHost}:${platform.environment.service.port}`;
    return {
      port: platform.environment.service.port,
      host: operatorAddress,
      hostOf: (operation: IApiOperation) =>
        operation.servers.includes(TENANT_HOST_SERVER)
          ? requireTenant(platform, CONTRACT_TENANT).host
          : operatorAddress,
      // The operations for demos exist only at the internal address: `features/demos/demoServiceAccess.feature` calls them there.
      isServed: (operation: IApiOperation) =>
        operation.servers.includes(INTERNAL_HOST_SERVER) === (platform.internalTls !== undefined),
      ...internalServiceOf(platform),
    };
  },
};
