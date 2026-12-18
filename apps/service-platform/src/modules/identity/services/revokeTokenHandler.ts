import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { revokeOAuthToken } from "./revokeOAuthToken.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeTokenRequest } from "../interfaces/RevokeTokenRequest.ts";

/**
 * `POST /auth/oauth/revoke`: revokes an access or refresh token of the client.
 *
 * @param context - The request.
 * @param input - The validated form body.
 * @returns The answer, or the OAuth error.
 */
export async function revokeTokenHandler(
  context: RequestContext,
  input: RevokeTokenRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await revokeOAuthToken(context, { body: input.body });
  if (!revoked.isOk) return revoked;
  return ok({ status: 200, headers: { "cache-control": "no-store" } });
}
