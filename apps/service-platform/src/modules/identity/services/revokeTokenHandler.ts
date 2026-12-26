import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { revokeOAuthToken } from "./revokeOAuthToken.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRevokeTokenRequest } from "../interfaces/IRevokeTokenRequest.ts";

/**
 * `POST /auth/oauth/revoke`: revokes an access or refresh token of the client.
 *
 * @param context - The request.
 * @param input - The validated form body.
 * @returns The answer, or the OAuth error.
 */
export async function revokeTokenHandler(
  context: IRequestContext,
  input: IRevokeTokenRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await revokeOAuthToken(context, { body: input.body });
  if (!revoked.isOk) return revoked;
  return ok({ status: 200, headers: { "cache-control": "no-store" } });
}
