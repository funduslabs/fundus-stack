import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { issueTokens } from "./issueTokens.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITokenRequest } from "../interfaces/ITokenRequest.ts";

/**
 * `POST /auth/oauth/token`: exchanges a code, refreshes tokens, or issues
 * the JWT of a service.
 *
 * @param context - The request.
 * @param input - The form body and the peer of the connection.
 * @returns The answer, or the OAuth error.
 */
export async function tokenHandler(
  context: IRequestContext,
  input: ITokenRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tokens = await issueTokens(context, input.body, input.peerName);
  if (!tokens.isOk) return tokens;
  return ok({ status: 200, document: tokens.value, headers: { "cache-control": "no-store" } });
}
