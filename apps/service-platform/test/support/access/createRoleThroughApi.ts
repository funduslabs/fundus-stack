import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { RoleFixtureInput } from "../interfaces/RoleFixtureInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Creates a custom role through `POST /organization/roles` and remembers
 * its id as `{<name>.id}`.
 */
export async function createRoleThroughApi(world: PlatformWorld, input: RoleFixtureInput): Promise<void> {
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/organization/roles",
    body: {
      data: {
        type: "roles",
        attributes: { name: input.name },
        relationships: {
          permissions: { data: input.permissions.map((id) => ({ type: "permissions", id })) },
        },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(`${input.name}.id`, created.data.id);
}
