import { FundusError } from "@fundusstack/core";
import { decryptSecret } from "../decryptSecret.ts";
import { assertGrantOf } from "./assertGrantOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import { grantOf } from "./grantOf.ts";
import type { GrantInput } from "./interfaces/GrantInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthGrant } from "./interfaces/OAuthGrant.ts";
import { requestTokens } from "./requestTokens.ts";

/**
 * Renews the access token with the refresh token. The result replaces the
 * stored grant: with rotation it holds the new refresh token, and the old
 * one no longer works. A revoked or expired grant, or one without refresh
 * token, is `oauth_grant_invalid`.
 */
export async function refreshGrant(context: OAuthContext, input: GrantInput): Promise<OAuthGrant> {
  assertGrantOf(input);
  const { grant, target, client, owner } = input;
  if (grant.refreshToken === undefined) {
    throw new FundusError("oauth_grant_invalid", "The grant has no refresh token; connect again.", {
      status: 409,
      details: { issuer: target.issuer },
    });
  }
  const refreshToken = decryptSecret({
    keyRing: context.keyRing,
    ciphertext: grant.refreshToken,
    associatedData: grantAssociatedDataOf({
      ...grant,
      owner,
      associatedData: input.associatedData,
      use: "oauth_refresh_token",
    }),
  });
  const tokens = await requestTokens(context, {
    target,
    client,
    tenantId: owner.tenantId,
    parameters: { grant_type: "refresh_token", refresh_token: refreshToken },
    signal: input.signal,
  });
  return grantOf(context, {
    tokens,
    issuer: grant.issuer,
    clientId: grant.clientId,
    owner,
    associatedData: input.associatedData,
    previous: grant,
  });
}
