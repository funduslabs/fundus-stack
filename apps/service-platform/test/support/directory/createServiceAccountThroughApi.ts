import { giveThroughApi } from "../access/giveThroughApi.ts";
import { callAsClient } from "../http/callAsClient.ts";
import { createClientSecretThroughApi } from "../identity/createClientSecretThroughApi.ts";
import { requestAccessTokenThroughApi } from "../identity/requestAccessTokenThroughApi.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ServiceAccountFixtureInput } from "../interfaces/ServiceAccountFixtureInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Lets the owner of an organization create a service account it owns
 * (`POST /organization/service-accounts`), give it permissions and a client
 * secret, with which the account signs in for the platform; its access
 * token is what the principal `<alias>` sends requests with. Remembers
 * `{<alias>.id}`, `{<alias>.secret}`, `{<alias>.credentialId}` and
 * `{<alias>.token}`.
 */
export async function createServiceAccountThroughApi(
  world: PlatformWorld,
  input: ServiceAccountFixtureInput,
): Promise<void> {
  const tenant = requireTenant(world, input.tenant);
  const owner = tenant.ownerAlias;
  const ownerId = owner === undefined ? undefined : world.values.get(`${owner}.id`);
  if (owner === undefined || ownerId === undefined) {
    throw new Error(`The organization "${tenant.alias}" has no signed-in owner who could create it.`);
  }
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, owner).client,
    method: "POST",
    host: tenant.host,
    path: "/api/platform/v1/organization/service-accounts",
    body: {
      data: {
        type: "service-accounts",
        attributes: { name: input.alias },
        relationships: { owner: { data: { type: "users", id: ownerId } } },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  const id = created.data.id;
  world.values.set(`${input.alias}.id`, id);
  for (const permission of input.permissions) {
    await giveThroughApi(world, {
      principal: owner,
      tenant: input.tenant,
      kind: "permissions",
      id: permission,
      holderType: "service-accounts",
      holderId: id,
    });
  }
  await createClientSecretThroughApi(world, { creator: owner, tenant: input.tenant, alias: input.alias });
  await requestAccessTokenThroughApi(world, {
    tenant: input.tenant,
    alias: input.alias,
    audience: "platform",
    as: input.alias,
  });
}
