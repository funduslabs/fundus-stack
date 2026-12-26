import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import { assertGrantOf } from "./assertGrantOf.ts";
import { decryptGrantToken } from "./decryptGrantToken.ts";
import { grantOf } from "./grantOf.ts";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthGrant } from "../interfaces/IOAuthGrant.ts";
import { requestTokens } from "./requestTokens.ts";

/**
 * Renews the access token with the refresh token. The result replaces the
 * stored grant: with rotation it holds the new refresh token, and the old
 * one no longer works. A revoked or expired grant, or one without refresh
 * token, is `oauth_grant_invalid`.
 *
 * @param context - The client's configuration.
 * @param input - The stored grant with the target, client, owner and connection row it is bound to.
 * @returns The new grant to store in place of the old one, or the error of the refresh.
 */
export async function refreshGrant(
  context: IOAuthContext,
  input: IGrantCall,
): Promise<IResult<IOAuthGrant, IError>> {
  const checked = assertGrantOf(input);
  if (!checked.isOk) return checked;
  const { grant, target, client, owner } = input;
  const refreshToken = decryptGrantToken(context, input, "oauth_refresh_token");
  if (!refreshToken.isOk) return refreshToken;
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: { grant_type: "refresh_token", refresh_token: refreshToken.value },
    signal: input.signal,
  });
  if (!tokens.isOk) return tokens;
  return grantOf(context, {
    tokens: tokens.value,
    issuer: grant.issuer,
    clientId: grant.clientId,
    owner,
    associatedData: input.associatedData,
    previous: grant,
  });
}
