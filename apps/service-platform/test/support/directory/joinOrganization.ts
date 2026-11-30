import { createTestClient } from "../createTestClient.ts";
import { giveThroughApi } from "../access/giveThroughApi.ts";
import { roleIdThroughApi } from "../access/roleIdThroughApi.ts";
import { callAsClient } from "../http/callAsClient.ts";
import { acceptInvitationThroughApi } from "../identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../identity/readUserIdThroughApi.ts";
import type { OrganizationMemberInput } from "../interfaces/OrganizationMemberInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Lets a user join an organization of the scenario and signs it in: the
 * organization's owner invites it (`POST /organization/invitations`), it
 * accepts the mailed link, and the owner gives it the named built-in roles
 * (`POST /organization/users/{id}/relationships/roles`). Remembers
 * `{<user>.email}` and `{<user>.id}`.
 */
export async function joinOrganization(world: PlatformWorld, input: OrganizationMemberInput): Promise<void> {
  const tenant = requireTenant(world, input.tenant);
  const owner = tenant.ownerAlias;
  if (owner === undefined) {
    throw new Error(`The organization "${tenant.alias}" has no signed-in owner who could invite.`);
  }
  const email = mailAddressOf(input.user, world.scenarioId);
  const { environment } = world;
  await callAsClient({
    environment,
    client: requirePrincipal(world, owner).client,
    method: "POST",
    host: tenant.host,
    path: "/api/platform/v1/organization/invitations",
    body: { data: { type: "invitations", attributes: { email } } },
    expectedStatus: 201,
  });
  const client = createTestClient();
  const authenticator = await acceptInvitationThroughApi({
    environment,
    client,
    tenant,
    email,
    displayName: input.user,
  });
  world.principals.set(input.user, {
    alias: input.user,
    email,
    headers: {},
    client,
    ...(authenticator ? { authenticator } : {}),
  });
  world.values.set(`${input.user}.email`, email);
  const userId = await readUserIdThroughApi({ environment, client, tenant });
  world.values.set(`${input.user}.id`, userId);
  for (const role of input.roles) {
    await giveThroughApi(world, {
      principal: owner,
      tenant: input.tenant,
      kind: "roles",
      id: await roleIdThroughApi(world, { principal: owner, tenant: input.tenant, role }),
      holderType: "users",
      holderId: userId,
    });
  }
}
