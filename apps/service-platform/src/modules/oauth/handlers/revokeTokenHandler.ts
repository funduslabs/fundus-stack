import type { OperationResult } from "@fundusstack/server";
import { revokeOAuthToken } from "../services/revokeOAuthToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeTokenRequest } from "../interfaces/RevokeTokenRequest.ts";

/**
 * `POST /auth/oauth/revoke`: revokes an access or refresh token of the client.
 */
export async function revokeTokenHandler(
  context: RequestContext,
  input: RevokeTokenRequest,
): Promise<OperationResult> {
  await revokeOAuthToken(context, { body: input.body });
  return { status: 200, headers: { "cache-control": "no-store" } };
}
