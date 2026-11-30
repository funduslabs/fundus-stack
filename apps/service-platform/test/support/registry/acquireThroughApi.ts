import { callAsClient } from "../http/callAsClient.ts";
import type { AcquisitionInput } from "../interfaces/AcquisitionInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { readJsonPointer } from "../readJsonPointer.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Acquires a product for an organization through the API as a principal
 * who holds `platform.manage_licenses`, and remembers the license id as
 * `{<product>.license}`.
 */
export async function acquireThroughApi(world: PlatformWorld, input: AcquisitionInput): Promise<void> {
  const document = await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/organization/licenses",
    body: {
      data: {
        type: "licenses",
        ...(input.plan === undefined ? {} : { attributes: { plan: input.plan } }),
        relationships: { product: { data: { type: "products", id: input.product } } },
      },
    },
    expectedStatus: 201,
  });
  world.values.set(`${input.product}.license`, String(readJsonPointer(document, "/data/id")));
}
