import { callAsClient } from "../http/callAsClient.ts";
import { createTestClient } from "../createTestClient.ts";
import type { ApplicationRegistrationInput } from "../interfaces/ApplicationRegistrationInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { applicationRedirectUri } from "./applicationRedirectUri.ts";

/**
 * Registers an application the way an MCP client does (open Dynamic
 * Client Registration) and remembers `{<name>.clientId}`,
 * `{<name>.redirectUri}` and, for a confidential client, `{<name>.secret}`
 * and its HTTP Basic credentials `{<name>.basic}`.
 */
export async function registerApplicationThroughApi(
  world: PlatformWorld,
  input: ApplicationRegistrationInput,
): Promise<void> {
  const body = (await callAsClient({
    environment: world.environment,
    client: createTestClient(),
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/auth/oauth/register",
    contentType: "application/json",
    body: {
      client_name: input.name,
      redirect_uris: [applicationRedirectUri],
      token_endpoint_auth_method: input.authMethod,
      ...input.keys,
    },
    expectedStatus: 201,
  })) as { readonly client_id: string; readonly client_secret?: string };
  world.values.set(`${input.name}.clientId`, body.client_id);
  world.values.set(`${input.name}.redirectUri`, applicationRedirectUri);
  if (body.client_secret === undefined) return;
  world.values.set(`${input.name}.secret`, body.client_secret);
  const basic = `${encodeURIComponent(body.client_id)}:${encodeURIComponent(body.client_secret)}`;
  world.values.set(`${input.name}.basic`, Buffer.from(basic).toString("base64"));
}
