import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IUserTokenResponse } from "../interfaces/IUserTokenResponse.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITokenResponseOfArgs } from "../interfaces/ITokenResponseOfArgs.ts";
import { signIdToken } from "./signIdToken.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The token response of a code exchange or refresh: the opaque access and
 * refresh tokens, and with `openid` an ID token and the granted scopes.
 *
 * @param context - The request.
 * @param input - The grant, the user, the tokens and the nonce.
 * @returns The response, or why the ID token could not be signed.
 */
export async function tokenResponseOf(
  context: IRequestContext,
  input: ITokenResponseOfArgs,
): Promise<IResult<IUserTokenResponse, IRequestError>> {
  const { grant, tokens } = input;
  const response: IUserTokenResponse = {
    access_token: tokens.accessToken,
    token_type: "Bearer",
    expires_in: Math.floor(usePlatformConfig().durations.accessToken / 1000),
    refresh_token: tokens.refreshToken,
  };
  if (!grant.claims.includes("openid")) return ok(response);
  const idToken = await signIdToken(context, { grant, user: input.user, nonce: input.nonce });
  if (!idToken.isOk) return idToken;
  return ok({ ...response, id_token: idToken.value, scope: grant.claims.join(" ") });
}
