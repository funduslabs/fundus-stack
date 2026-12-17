import { callAsClient } from "../http/callAsClient.ts";
import type { DelegationInput } from "../interfaces/DelegationInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { signInThroughApi } from "./signInThroughApi.ts";

/**
 * Lets a service act for a user the way the user does it: signs the user in
 * again, since creating a delegation needs a recent sign-in, creates the
 * delegation for 30 days and remembers its id as `{<user>.delegation}`.
 */
export async function delegateThroughApi(world: PlatformWorld, input: DelegationInput): Promise<void> {
  const principal = requirePrincipal(world, input.user);
  const host = requireTenant(world, input.tenant).host;
  await signInThroughApi({
    environment: world.environment,
    client: principal.client,
    host,
    email: principal.email,
    principalType: "user",
    ...(principal.authenticator ? { authenticator: principal.authenticator } : {}),
  });
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const body = (await callAsClient({
    environment: world.environment,
    client: principal.client,
    method: "POST",
    host,
    path: "/api/platform/v1/auth/delegations",
    body: {
      data: {
        type: "delegations",
        attributes: { service: input.service, receivers: input.receivers, expiresAt },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(`${input.user}.delegation`, body.data.id);
}
