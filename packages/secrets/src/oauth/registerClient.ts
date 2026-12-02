import { FundusError } from "@funduslabs/core";
import { encryptSecret } from "../encryptSecret.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { OAuthClientAuthMethod } from "./interfaces/OAuthClientAuthMethod.ts";
import type { OAuthClientCredentials } from "./interfaces/OAuthClientCredentials.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { RegisterOAuthClientInput } from "./interfaces/RegisterOAuthClientInput.ts";
import { registrationResponseSchema } from "./registrationResponseSchema.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "./tokenErrorOf.ts";

/** Client authentication methods this client can use, most preferred first. */
const AUTH_METHODS: readonly OAuthClientAuthMethod[] = ["client_secret_basic", "client_secret_post", "none"];

/**
 * Registers a confidential client at the target (RFC 7591) for the code
 * and refresh token grants, with the first authentication method the
 * target accepts. The client secret comes back encrypted, bound to the
 * tenant, issuer and client id. `oauth_target_unsupported` when the
 * target offers no registration.
 */
export async function registerClient(
  context: OAuthContext,
  input: RegisterOAuthClientInput,
): Promise<OAuthClientCredentials> {
  const { target } = input;
  if (target.registrationEndpoint === undefined) {
    throw new FundusError("oauth_target_unsupported", "The target offers no client registration.", {
      status: 502,
      details: { issuer: target.issuer },
    });
  }
  const requested = AUTH_METHODS.find((method) => target.tokenEndpointAuthMethods.includes(method)) ?? "none";
  const scopes = input.scopes ?? target.scopes;
  const response = await sendOAuthRequest(context, {
    url: checkOAuthUrl(context, target.registrationEndpoint, "registration endpoint"),
    method: "POST",
    json: {
      client_name: input.clientName,
      redirect_uris: input.redirectUris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: requested,
      ...(scopes === undefined || scopes.length === 0 ? {} : { scope: scopes.join(" ") }),
    },
    signal: input.signal,
  });
  if (response.status !== 201 && response.status !== 200) throw tokenErrorOf(response, target.issuer);
  const parsed = registrationResponseSchema.safeParse(response.body);
  const method = (parsed.data?.token_endpoint_auth_method ?? requested) as OAuthClientAuthMethod;
  if (
    !parsed.success ||
    !AUTH_METHODS.includes(method) ||
    (method !== "none") !== (parsed.data.client_secret !== undefined)
  ) {
    throw new FundusError("oauth_target_rejected", "The target's registration response is malformed.", {
      status: 502,
      details: { issuer: target.issuer },
    });
  }
  const { client_id: clientId, client_secret: secret, client_secret_expires_at: expiresAt } = parsed.data;
  return {
    clientId,
    tokenEndpointAuthMethod: method,
    ...(secret === undefined
      ? {}
      : {
          clientSecret: {
            ciphertext: encryptSecret({
              keyRing: context.keyRing,
              plaintext: secret,
              associatedData: clientSecretAssociatedDataOf(input.tenantId, target.issuer, clientId),
            }),
          },
        }),
    ...(expiresAt === undefined || expiresAt === 0
      ? {}
      : { clientSecretExpiresAt: new Date(expiresAt * 1000) }),
  };
}
