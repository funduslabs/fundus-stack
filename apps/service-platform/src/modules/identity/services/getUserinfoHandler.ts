import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { userinfoOf } from "./userinfoOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * `GET /auth/oauth/userinfo`: the claims about the user of the access token.
 *
 * @param context - The request.
 * @returns The answer, or `401` `invalid_token`.
 */
export async function getUserinfoHandler(
  context: IRequestContext,
): Promise<IResult<IOperationResult, IRequestError>> {
  const claims = await userinfoOf(context);
  if (!claims.isOk) return claims;
  return ok({ status: 200, document: claims.value, headers: { "cache-control": "no-store" } });
}
