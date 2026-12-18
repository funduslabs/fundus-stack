import { callAsClient } from "../http/callAsClient.ts";
import type { CredentialFixtureInput } from "../interfaces/CredentialFixtureInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { createClientKey } from "../oauth/createClientKey.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Registers a new public key for a service account through
 * `POST /organization/service-accounts/{serviceAccountId}/service-account-credentials` and keeps the key
 * pair as the one of the client `<alias>`, so that assertions can be signed.
 * Remembers `{<alias>.clientId}` and `{<alias>.keyId}`.
 */
export async function registerPublicKeyThroughApi(
  world: PlatformWorld,
  input: CredentialFixtureInput,
): Promise<void> {
  const id = world.values.get(`${input.alias}.id`);
  if (id === undefined) throw new Error(`The scenario has no service account "${input.alias}".`);
  const key = await createClientKey();
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.creator).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: `/api/platform/v1/organization/service-accounts/${id}/service-account-credentials`,
    body: {
      data: {
        type: "service-account-credentials",
        attributes: { kind: "key", name: `${input.alias} key ${Date.now()}`, publicKey: key.publicJwk },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.clientKeys.set(input.alias, key);
  world.values.set(`${input.alias}.clientId`, id);
  world.values.set(`${input.alias}.keyId`, created.data.id);
}
