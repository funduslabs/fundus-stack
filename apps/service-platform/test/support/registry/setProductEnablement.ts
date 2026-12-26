import { formatExchange } from "@fundusstack/testing-sdk/steps";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import { harnessOperatorClient } from "../identity/harnessOperatorClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ProductEnablementInput } from "../interfaces/ProductEnablementInput.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";

/**
 * Enables or disables a product for an organization as the harness
 * operator does it: `PATCH /tenants/{tenantId}/products/{id}` with the
 * product's current `ETag` (`updateTenantProduct`), which applies the
 * product's relationships before it answers. The exchanges are not the
 * scenario's.
 */
export async function setProductEnablement(
  world: PlatformWorld,
  input: ProductEnablementInput,
): Promise<void> {
  const { environment } = world;
  const path = `/api/platform/v1/tenants/${requireTenant(world, input.tenant).id}/products/${input.product}`;
  const client = await harnessOperatorClient(environment);
  const port = environment.service.port;
  const read = await sendClientRequest({
    port,
    client,
    request: { method: "GET", host: testBaseHost, path, headers: {} },
  });
  if (read.response.status !== 200) throw new Error(`Expected 200:\n${formatExchange(read)}`);
  const changed = await sendClientRequest({
    port,
    client,
    request: {
      method: "PATCH",
      host: testBaseHost,
      path,
      headers: {
        "content-type": "application/vnd.api+json",
        "if-match": String(read.response.headers["etag"]),
      },
      body: JSON.stringify({
        data: { type: "products", id: input.product, attributes: { isEnabled: input.isEnabled } },
      }),
    },
  });
  if (changed.response.status !== 200) throw new Error(`Expected 200:\n${formatExchange(changed)}`);
}
