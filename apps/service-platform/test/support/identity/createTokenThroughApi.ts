import { createTestClient } from "../createTestClient.ts";
import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { TokenFixtureInput } from "../interfaces/TokenFixtureInput.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Creates a personal access token or API token through
 * `POST /organization/{users|service-accounts}/{id}/tokens` and makes it a
 * principal that sends `Authorization: Bearer <secret>` from its own
 * client address. Remembers `{<alias>.token}` and `{<alias>.tokenId}`.
 */
export async function createTokenThroughApi(world: PlatformWorld, input: TokenFixtureInput): Promise<void> {
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.creator).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: `/api/platform/v1/organization/${input.holderPath}/tokens`,
    body: {
      data: {
        type: input.holderPath.startsWith("users/") ? "personal-access-tokens" : "api-tokens",
        attributes: { name: `${input.alias} token` },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string }; readonly meta: { readonly secret: string } };
  world.values.set(`${input.alias}.token`, created.meta.secret);
  world.values.set(`${input.alias}.tokenId`, created.data.id);
  world.principals.set(input.alias, {
    alias: input.alias,
    email: world.principals.get(input.alias)?.email ?? mailAddressOf(input.alias, world.scenarioId),
    headers: { authorization: `Bearer ${created.meta.secret}` },
    client: createTestClient(),
  });
}
