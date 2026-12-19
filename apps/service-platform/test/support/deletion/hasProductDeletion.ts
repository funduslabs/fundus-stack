import { formatExchange, readJsonPointer } from "@fundusstack/testing";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import { harnessOperatorClient } from "../identity/harnessOperatorClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";
import type { ProductOfTenant } from "./interfaces/ProductOfTenant.ts";

/**
 * Whether data of a disabled product of the tenant still waits to be
 * deleted: `GET /tenants/{tenantId}/products/{id}` (`getTenantProduct`) as
 * the harness operator shows a `dataStatus` until then.
 */
export async function hasProductDeletion(world: PlatformWorld, input: ProductOfTenant): Promise<boolean> {
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client: await harnessOperatorClient(world.environment),
    request: {
      method: "GET",
      host: testBaseHost,
      path: `/api/platform/v1/tenants/${requireTenant(world, input.tenant).id}/products/${input.product}`,
      headers: {},
    },
  });
  if (exchange.response.status !== 200) throw new Error(`Expected 200:\n${formatExchange(exchange)}`);
  return readJsonPointer(exchange.response.json, "/data/attributes/dataStatus") !== undefined;
}
