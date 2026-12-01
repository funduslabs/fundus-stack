import type { UserTokenResponse } from "../../../generated/interfaces/UserTokenResponse.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { TokenResponseInput } from "../interfaces/TokenResponseInput.ts";
import { signIdToken } from "./signIdToken.ts";

/**
 * The token response of a code exchange or refresh: the opaque access and
 * refresh tokens, and with `openid` an ID token and the granted scopes.
 */
export async function tokenResponseOf(
  context: RequestContext,
  input: TokenResponseInput,
): Promise<UserTokenResponse> {
  const { grant, tokens } = input;
  const openid = grant.claims.includes("openid");
  return {
    access_token: tokens.accessToken,
    token_type: "Bearer",
    expires_in: Math.floor(context.config.durations.accessToken / 1000),
    refresh_token: tokens.refreshToken,
    ...(openid
      ? {
          id_token: await signIdToken(context, { grant, user: input.user, nonce: input.nonce }),
          scope: grant.claims.join(" "),
        }
      : {}),
  };
}
