import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { assertGrantOf } from "./assertGrantOf.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import { decryptGrantToken } from "./decryptGrantToken.ts";
import type { IClientAuthentication } from "../interfaces/IClientAuthentication.ts";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";
import type { IOAuthClientAuthMethod } from "../interfaces/IOAuthClientAuthMethod.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IRevokeGrantResult } from "../interfaces/IRevokeGrantResult.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "../errors/tokenErrorOf.ts";

/**
 * Asks the target to revoke the grant (RFC 7009): the refresh token, or
 * the access token when there is none. Whether related tokens end too is
 * the target's policy. The client authenticates the way the revocation
 * endpoint accepts, `client_secret_basic` when the server does not say
 * (RFC 8414 §2). `{ isRevoked: false }` when the target offers no
 * revocation endpoint; the product deletes the stored grant either way.
 *
 * @param context - The client's configuration.
 * @param input - The stored grant with the target, client, owner and connection row it is bound to.
 * @returns Whether the target revoked the grant, or the error of the request.
 */
export async function revokeGrant(
  context: IOAuthContext,
  input: IGrantCall,
): Promise<IResult<IRevokeGrantResult, IError>> {
  const checked = assertGrantOf(input);
  if (!checked.isOk) return checked;
  const { grant, target } = input;
  if (target.revocationEndpoint === undefined) return ok({ isRevoked: false });
  const use = grant.refreshToken === undefined ? "oauth_access_token" : "oauth_refresh_token";
  const token = decryptGrantToken(context, input, use);
  if (!token.isOk) return token;
  const authentication = await revocationAuthenticationOf(context, input);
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
  return ok({ isRevoked: true });
}

/** The headers and parameters that authenticate the client at the revocation endpoint. */
async function revocationAuthenticationOf(
  context: IOAuthContext,
  input: IGrantCall,
): Promise<IResult<IClientAuthentication, IError>> {
  const method = revocationMethodOf(input);
  if (!method.isOk) return method;
  return clientAuthenticationOf(context, { ...input, tenantId: input.owner.tenantId, method: method.value });
}

/**
 * The client's authentication method at the revocation endpoint: its own method if
 * the endpoint accepts it, else another one that sends the client secret.
 */
function revocationMethodOf({
  target,
  client,
}: IGrantCall): IResult<IOAuthClientAuthMethod, IError<"oauth_target_unsupported">> {
  const isPublic = client.tokenEndpointAuthMethod === "none";
  const accepted = target.revocationEndpointAuthMethods ?? (isPublic ? ["none"] : ["client_secret_basic"]);
  const method = [client.tokenEndpointAuthMethod, ...SECRET_METHODS].find(
    (candidate) => accepted.includes(candidate) && (candidate === "none") === isPublic,
  );
  if (method !== undefined) return ok(method);
  return err({
    code: "oauth_target_unsupported",
    detail: "The revocation endpoint accepts no method this client has.",
    cause: { issuer: target.issuer },
  });
}

/** Methods that send the client secret, tried when the client's own is not accepted. */
const SECRET_METHODS: readonly IOAuthClientAuthMethod[] = [
  "client_secret_basic",
  "client_secret_post",
] as const;
