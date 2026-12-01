import { callAsClient } from "../http/callAsClient.ts";
import type { UserIdLookup } from "../interfaces/UserIdLookup.ts";

/**
 * Reads the id of a signed-in user from `GET /auth/me`.
 */
export async function readUserIdThroughApi(input: UserIdLookup): Promise<string> {
  const me = (await callAsClient({
    environment: input.environment,
    client: input.client,
    method: "GET",
    host: input.tenant.host,
    path: "/api/platform/v1/auth/me",
    expectedStatus: 200,
  })) as { readonly data: { readonly id: string } };
  return me.data.id;
}
