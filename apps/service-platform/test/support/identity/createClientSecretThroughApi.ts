import { callAsClient } from "../http/callAsClient.ts";
import type { CredentialFixtureInput } from "../interfaces/CredentialFixtureInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Creates a client secret for a service account through
 * `POST /organization/service-accounts/{serviceAccountId}/service-account-credentials`. Remembers
 * `{<alias>.secret}` and `{<alias>.credentialId}`.
 */
export async function createClientSecretThroughApi(
  world: PlatformWorld,
  input: CredentialFixtureInput,
): Promise<void> {
  const id = world.values.get(`${input.alias}.id`);
  if (id === undefined) throw new Error(`The scenario has no service account "${input.alias}".`);
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.creator).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: `/api/platform/v1/organization/service-accounts/${id}/service-account-credentials`,
    body: {
      data: {
        type: "service-account-credentials",
        attributes: { kind: "secret", name: `${input.alias} secret ${Date.now()}` },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string }; readonly meta: { readonly credential: string } };
  world.values.set(`${input.alias}.secret`, created.meta.credential);
  world.values.set(`${input.alias}.credentialId`, created.data.id);
}
