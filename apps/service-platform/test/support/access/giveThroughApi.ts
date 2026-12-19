import { callAsClient } from "../http/callAsClient.ts";
import type { AssignmentFixtureInput } from "../interfaces/AssignmentFixtureInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Gives a role or permission to a user, team or service account through
 * `POST /organization/{users|teams|service-accounts}/{id}/relationships/{roles|permissions}`.
 */
export async function giveThroughApi(world: PlatformWorld, input: AssignmentFixtureInput): Promise<void> {
  await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: `/api/platform/v1/organization/${input.holderType}/${input.holderId}/relationships/${input.kind}`,
    body: {
      data: [
        {
          type: input.kind,
          id: input.id,
          ...(input.shouldIncludeSubteams === undefined
            ? {}
            : { meta: { shouldIncludeSubteams: input.shouldIncludeSubteams } }),
        },
      ],
    },
    expectedStatus: 204,
  });
}
