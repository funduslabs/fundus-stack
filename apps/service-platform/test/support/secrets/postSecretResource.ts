import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { SecretResourcePost } from "../interfaces/SecretResourcePost.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/** Creates a resource of the secret store as a principal and returns its id. */
export async function postSecretResource(world: PlatformWorld, input: SecretResourcePost): Promise<string> {
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: input.path,
    body: { data: input.data },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  return created.data.id;
}
