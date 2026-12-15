import { createTestClient } from "../createTestClient.ts";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import type { AccessTokenFixtureInput } from "../interfaces/AccessTokenFixtureInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../mailAddressOf.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Signs a service account in with its client secret
 * (`client_credentials`, HTTP Basic) at `POST /auth/oauth/token` and makes
 * the access token a principal that sends `Authorization: Bearer <token>`
 * from its own client address. Remembers `{<as>.token}`.
 */
export async function requestAccessTokenThroughApi(
  world: PlatformWorld,
  input: AccessTokenFixtureInput,
): Promise<void> {
  const id = world.values.get(`${input.alias}.id`) ?? "";
  const secret = world.values.get(`${input.alias}.secret`) ?? "";
  if (id === "" || secret === "")
    throw new Error(`The service account "${input.alias}" has no client secret.`);
  const client = createTestClient();
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client,
    request: {
      method: "POST",
      host: requireTenant(world, input.tenant).host,
      path: "/api/platform/v1/auth/oauth/token",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      },
      body: `grant_type=client_credentials&audience=${encodeURIComponent(input.audience)}`,
    },
  });
  const token = (exchange.response.json as { readonly access_token?: string }).access_token;
  if (exchange.response.status !== 200 || token === undefined) {
    throw new Error(
      `The service account "${input.alias}" got no access token (${exchange.response.status}).`,
    );
  }
  world.values.set(`${input.as}.token`, token);
  world.principals.set(input.as, {
    alias: input.as,
    email: world.principals.get(input.as)?.email ?? mailAddressOf(input.as, world.scenarioId),
    headers: { authorization: `Bearer ${token}` },
    client,
  });
}
