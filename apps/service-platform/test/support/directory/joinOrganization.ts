import { randomBytes } from "node:crypto";
import { createTestClient } from "../createTestClient.ts";
import { applicationUrl } from "../database/applicationUrl.ts";
import { insertInvitation } from "../database/insertInvitation.ts";
import { acceptInvitationThroughApi } from "../identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../identity/readUserIdThroughApi.ts";
import type { OrganizationMemberInput } from "../interfaces/OrganizationMemberInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Lets a user join an organization of the scenario: writes an invitation
 * (until the invitations API exists) and accepts it through the API, so
 * the user is signed in. Remembers `{<user>.email}` and `{<user>.id}`.
 */
export async function joinOrganization(world: PlatformWorld, input: OrganizationMemberInput): Promise<void> {
  const tenant = requireTenant(world, input.tenant);
  const email = mailAddressOf(input.user, world.scenarioId);
  const token = randomBytes(32).toString("base64url");
  await insertInvitation({
    url: applicationUrl(world),
    tenantId: tenant.id,
    email,
    token,
    roles: input.roles,
  });
  const client = createTestClient();
  const { environment } = world;
  const authenticator = await acceptInvitationThroughApi({
    environment,
    client,
    tenant,
    email,
    displayName: input.user,
    token,
  });
  world.principals.set(input.user, {
    alias: input.user,
    email,
    headers: {},
    client,
    ...(authenticator ? { authenticator } : {}),
  });
  world.values.set(`${input.user}.email`, email);
  world.values.set(`${input.user}.id`, await readUserIdThroughApi({ environment, client, tenant }));
}
