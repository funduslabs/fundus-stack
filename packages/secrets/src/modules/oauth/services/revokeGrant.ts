import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { assertGrantOf } from "./assertGrantOf.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { GrantInput } from "../interfaces/GrantInput.ts";
import type { OAuthClientAuthMethod } from "../interfaces/OAuthClientAuthMethod.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { RevokeGrantResult } from "../interfaces/RevokeGrantResult.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "../errors/tokenErrorOf.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * Asks the target to revoke the grant (RFC 7009): the refresh token, or
 * the access token when there is none. Whether related tokens end too is
 * the target's policy. The client authenticates the way the revocation
 * endpoint accepts, `client_secret_basic` when the server does not say
 * (RFC 8414 §2). `{ revoked: false }` when the target offers no
 * revocation endpoint; the product deletes the stored grant either way.
 */
export async function revokeGrant(
  context: OAuthContext,
  input: GrantInput,
): Promise<IResult<RevokeGrantResult, IError>> {
  const checked = assertGrantOf(input);
  if (!checked.isOk) return checked;
  const { grant, target, client, owner } = input;
  if (target.revocationEndpoint === undefined) return ok({ revoked: false });
  const use = grant.refreshToken === undefined ? "oauth_access_token" : "oauth_refresh_token";
  const associatedData = grantAssociatedDataOf({
    ...grant,
    owner,
    associatedData: input.associatedData,
    use,
  });
  if (!associatedData.isOk) return associatedData;
  const token = decryptWithKeyRings(context, {
    ciphertext: grant.refreshToken ?? grant.accessToken,
    associatedData: associatedData.value,
  });
  if (!token.isOk) return token;
  const isPublic = client.tokenEndpointAuthMethod === "none";
  const accepted = target.revocationEndpointAuthMethods ?? (isPublic ? ["none"] : ["client_secret_basic"]);
  const method = [client.tokenEndpointAuthMethod, ...SECRET_METHODS].find(
    (candidate) => accepted.includes(candidate) && (candidate === "none") === isPublic,
  );
  if (method === undefined) {
    return err({
      code: "oauth_target_unsupported",
      detail: "The revocation endpoint accepts no method this client has.",
      cause: { issuer: target.issuer },
    });
  }
  const authentication = await clientAuthenticationOf(context, {
    ...input,
    tenantId: owner.tenantId,
    method,
  });
  if (!authentication.isOk) return authentication;
  const url = checkOAuthUrl(context, target.revocationEndpoint, "revocation endpoint");
  if (!url.isOk) return url;
  const form = new URLSearchParams({
    token: token.value,
    token_type_hint: use === "oauth_refresh_token" ? "refresh_token" : "access_token",
    ...authentication.value.parameters,
  });
  const response = await sendOAuthRequest(context, {
    url: url.value,
    method: "POST",
    form,
    headers: authentication.value.headers,
    signal: input.signal,
  });
  if (!response.isOk) return response;
  if (response.value.status !== 200) return err(tokenErrorOf(response.value, target.issuer));
  return ok({ revoked: true });
}

/** Methods that send the client secret, tried when the client's own is not accepted. */
const SECRET_METHODS: readonly OAuthClientAuthMethod[] = [
  "client_secret_basic",
  "client_secret_post",
] as const;
