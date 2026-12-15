import { FundusError } from "@fundusstack/core";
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
 * Registers a client at the target (RFC 7591) for the code and refresh
 * token grants, with the first authentication method both sides support.
 * The response must echo the redirect URIs, keep the code and refresh
 * grants (when it lists grants) and the code response type, and name an
 * authentication method the token endpoint accepts. The client secret comes back encrypted, bound to the
 * tenant, issuer and client id. `oauth_target_unsupported` when the target
 * offers no registration or no common authentication method.
 */
export async function registerClient(
  context: OAuthContext,
  input: RegisterOAuthClientInput,
): Promise<OAuthClientCredentials> {
  const { target } = input;
  const requested = AUTH_METHODS.find((method) => target.tokenEndpointAuthMethods.includes(method));
  if (target.registrationEndpoint === undefined || requested === undefined) {
    throw new FundusError(
      "oauth_target_unsupported",
      "The target offers no client registration this client can use.",
      {
        status: 502,
        details: { issuer: target.issuer },
      },
    );
  }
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
  if (!parsed.success) throw malformed(target.issuer);
  const registration = parsed.data;
  const method = (registration.token_endpoint_auth_method ?? requested) as OAuthClientAuthMethod;
  const usable =
    AUTH_METHODS.includes(method) &&
    target.tokenEndpointAuthMethods.includes(method) &&
    (method !== "none") === (registration.client_secret !== undefined) &&
    registration.redirect_uris !== undefined &&
    input.redirectUris.every((uri) => registration.redirect_uris?.includes(uri)) &&
    (registration.grant_types === undefined ||
      (registration.grant_types.includes("authorization_code") &&
        registration.grant_types.includes("refresh_token"))) &&
    (registration.response_types ?? ["code"]).includes("code");
  if (!usable) throw malformed(target.issuer);
  const { client_id: clientId, client_secret: secret, client_secret_expires_at: expiresAt } = registration;
  return {
    issuer: target.issuer,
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

/** The error for a registration the flow cannot use. */
function malformed(issuer: string): FundusError {
  return new FundusError("oauth_target_rejected", "The target's registration is malformed or unusable.", {
    status: 502,
    details: { issuer },
  });
}
