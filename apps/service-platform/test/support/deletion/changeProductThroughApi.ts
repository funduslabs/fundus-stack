import { sendScenarioRequest } from "../http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import type { ProductChangeInput } from "./interfaces/ProductChangeInput.ts";

/** Changes a tenant's product as an operator does: `PATCH` with the product's current `ETag`. */
export async function changeProductThroughApi(
  world: PlatformWorld,
  input: ProductChangeInput,
): Promise<void> {
  const { operator, product, attributes } = input;
  const path = `/api/platform/v1/tenants/${requireTenant(world, input.tenant).id}/products/${product}`;
  const read = await sendScenarioRequest(world, { method: "GET", path, principal: operator });
  world.pendingRequest = {
    headers: { "if-match": String(read.response.headers["etag"]) },
    body: JSON.stringify({ data: { type: "products", id: product, attributes } }),
  };
  await sendScenarioRequest(world, { method: "PATCH", path, principal: operator });
}
