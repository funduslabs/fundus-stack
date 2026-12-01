import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { TeamFixtureInput } from "../interfaces/TeamFixtureInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Creates a team through `POST /organization/teams` as a principal, inside
 * a parent team when one is named, and remembers its id as `{<name>.id}`.
 */
export async function createTeamThroughApi(world: PlatformWorld, input: TeamFixtureInput): Promise<void> {
  const parentId = input.parent === undefined ? undefined : world.values.get(`${input.parent}.id`);
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/organization/teams",
    body: {
      data: {
        type: "teams",
        attributes: { name: input.name },
        ...(parentId === undefined
          ? {}
          : { relationships: { parent: { data: { type: "teams", id: parentId } } } }),
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(`${input.name}.id`, created.data.id);
}
