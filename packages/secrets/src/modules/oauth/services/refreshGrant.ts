import { err, type IError, type IResult } from "@fundusstack/core";
import { assertGrantOf } from "./assertGrantOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import { grantOf } from "./grantOf.ts";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthGrant } from "../interfaces/IOAuthGrant.ts";
import { requestTokens } from "./requestTokens.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * Renews the access token with the refresh token. The result replaces the
 * stored grant: with rotation it holds the new refresh token, and the old
 * one no longer works. A revoked or expired grant, or one without refresh
 * token, is `oauth_grant_invalid`.
 */
export async function refreshGrant(
  context: IOAuthContext,
  input: IGrantCall,
): Promise<IResult<IOAuthGrant, IError>> {
  const checked = assertGrantOf(input);
  if (!checked.isOk) return checked;
  const { grant, target, client, owner } = input;
  if (grant.refreshToken === undefined) {
    return err({
      code: "oauth_grant_invalid",
      detail: "The grant has no refresh token; connect again.",
      cause: { issuer: target.issuer },
    });
  }
  const associatedData = grantAssociatedDataOf({
    ...grant,
    owner,
    associatedData: input.associatedData,
    use: "oauth_refresh_token",
  });
  if (!associatedData.isOk) return associatedData;
  const refreshToken = decryptWithKeyRings(context, {
    ciphertext: grant.refreshToken,
    associatedData: associatedData.value,
  });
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
