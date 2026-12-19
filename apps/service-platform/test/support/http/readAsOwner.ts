import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { callAsClient } from "./callAsClient.ts";

/**
 * Reads a path of the tenant as its owner, for a harness check, and returns
 * the parsed body; fails unless the answer is `200`. The exchange is not the
 * scenario's.
 *
 * @param world - The scenario.
 * @param input - The alias of the tenant and the path with its query.
 * @returns The JSON:API document.
 */
export async function readAsOwner(
  world: PlatformWorld,
  input: { readonly tenant: string; readonly path: string },
): Promise<unknown> {
  const tenant = requireTenant(world, input.tenant);
  if (tenant.ownerAlias === undefined)
    throw new Error(`The tenant "${input.tenant}" has no owner to read ${input.path}.`);
  return callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, tenant.ownerAlias).client,
    method: "GET",
    host: tenant.host,
    path: input.path,
    expectedStatus: 200,
  });
}
