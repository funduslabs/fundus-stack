import { randomBytes } from "node:crypto";
import { createTestClient } from "../createTestClient.ts";
import { applicationUrl } from "../database/applicationUrl.ts";
import { insertInvitation } from "../database/insertInvitation.ts";
import { callAsClient } from "../http/callAsClient.ts";
import { acceptInvitationThroughApi } from "../identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../identity/readUserIdThroughApi.ts";
import type { OrganizationMemberInput } from "../interfaces/OrganizationMemberInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { InvitationTarget } from "../interfaces/InvitationTarget.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Lets a user join an organization of the scenario and signs it in: a
 * member is invited by the organization's owner (`POST
 * /organization/invitations`) and accepts the mailed link; an extra owner
 * still gets a seeded invitation row, since owner roles are assigned
 * through the access module (FUN-23). Remembers `{<user>.email}` and
 * `{<user>.id}`.
 */
export async function joinOrganization(world: PlatformWorld, input: OrganizationMemberInput): Promise<void> {
  const tenant = requireTenant(world, input.tenant);
  const email = mailAddressOf(input.user, world.scenarioId);
  const token =
    input.roles.length === 0
      ? await inviteThroughApi(world, { tenant, email })
      : await seedInvitation(world, { tenant, email, roles: input.roles });
  const client = createTestClient();
  const { environment } = world;
  const authenticator = await acceptInvitationThroughApi({
    environment,
    client,
    tenant,
    email,
    displayName: input.user,
    ...(token === undefined ? {} : { token }),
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

/** Invites the address as the organization's owner; the token comes with the mail. */
async function inviteThroughApi(world: PlatformWorld, input: InvitationTarget): Promise<undefined> {
  if (input.tenant.ownerAlias === undefined) {
    throw new Error(`The organization "${input.tenant.alias}" has no signed-in owner who could invite.`);
  }
  await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.tenant.ownerAlias).client,
    method: "POST",
    host: input.tenant.host,
    path: "/api/platform/v1/organization/invitations",
    body: { data: { type: "invitations", attributes: { email: input.email } } },
    expectedStatus: 201,
  });
  return undefined;
}

/** Seeds an invitation with built-in roles and returns its token. */
async function seedInvitation(world: PlatformWorld, input: InvitationTarget): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await insertInvitation({
    url: applicationUrl(world),
    tenantId: input.tenant.id,
    email: input.email,
    token,
    roles: input.roles ?? [],
  });
  return token;
}
