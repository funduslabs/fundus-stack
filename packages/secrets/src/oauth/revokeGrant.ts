import { decryptSecret } from "../decryptSecret.ts";
import { assertGrantOf } from "./assertGrantOf.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { GrantInput } from "./interfaces/GrantInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { RevokeGrantResult } from "./interfaces/RevokeGrantResult.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "./tokenErrorOf.ts";

/**
 * Revokes the grant at the target (RFC 7009): the refresh token, which
 * ends the whole grant, or the access token when there is none.
 * `{ revoked: false }` when the target offers no revocation endpoint; the
 * product deletes the stored grant either way.
 */
export async function revokeGrant(context: OAuthContext, input: GrantInput): Promise<RevokeGrantResult> {
  assertGrantOf(input);
  const { grant, target, owner } = input;
  if (target.revocationEndpoint === undefined) return { revoked: false };
  const use = grant.refreshToken === undefined ? "oauth_access_token" : "oauth_refresh_token";
  const token = decryptSecret({
    keyRing: context.keyRing,
    ciphertext: grant.refreshToken ?? grant.accessToken,
    associatedData: grantAssociatedDataOf({ ...grant, owner, associatedData: input.associatedData, use }),
  });
  const authentication = await clientAuthenticationOf(context, { ...input, tenantId: owner.tenantId });
  const form = new URLSearchParams({
    token,
    token_type_hint: use === "oauth_refresh_token" ? "refresh_token" : "access_token",
    ...authentication.parameters,
  });
  const response = await sendOAuthRequest(context, {
    url: checkOAuthUrl(context, target.revocationEndpoint, "revocation endpoint"),
    method: "POST",
    form,
    headers: authentication.headers,
    signal: input.signal,
  });
  if (response.status !== 200) throw tokenErrorOf(response, target.issuer);
  return { revoked: true };
}
