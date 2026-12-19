import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Creates a user through `POST /organization/users` as a principal, with
 * the scenario's mail address of the alias, and remembers its id as
 * `{<alias>.id}`.
 */
export async function createUserThroughApi(
  world: PlatformWorld,
  input: { readonly principal: string; readonly alias: string; readonly tenant: string },
): Promise<void> {
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/organization/users",
    body: {
      data: {
        type: "users",
        attributes: { email: mailAddressOf(input.alias, world.scenarioId), displayName: input.alias },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(`${input.alias}.id`, created.data.id);
}
