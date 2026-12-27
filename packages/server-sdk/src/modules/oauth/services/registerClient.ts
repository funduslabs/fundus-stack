import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { z } from "zod";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { IOAuthClientAuthMethod } from "../interfaces/IOAuthClientAuthMethod.ts";
import type { IOAuthClientCredentials } from "../interfaces/IOAuthClientCredentials.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IRegisterClientArgs } from "../interfaces/IRegisterClientArgs.ts";
import type { IUsableRegistration } from "../interfaces/IUsableRegistration.ts";
import { registrationResponseSchema } from "../schemas/registrationResponseSchema.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "../errors/tokenErrorOf.ts";

/** Client authentication methods this client can use, most preferred first. */
const AUTH_METHODS: readonly IOAuthClientAuthMethod[] = [
  "client_secret_basic",
  "client_secret_post",
  "none",
] as const;

/**
 * Registers a client at the target (RFC 7591) for the code and refresh
 * token grants, with the first authentication method both sides support.
 * The response must echo the redirect URIs, keep the code and refresh
 * grants (when it lists grants) and the code response type, and name an
 * authentication method the token endpoint accepts. The client secret comes back encrypted, bound to the
 * tenant, issuer and client id. `oauth_target_unsupported` when the target
 * offers no registration or no common authentication method.
 *
 * @param context - The client's configuration.
 * @param input - The target, the tenant, the redirect URIs and the client name to register.
 * @returns The client credentials with the secret encrypted, or the error of the registration.
 */
export async function registerClient(
  context: IOAuthContext,
  input: IRegisterClientArgs,
): Promise<IResult<IOAuthClientCredentials, IError>> {
  const { target } = input;
  const requested = AUTH_METHODS.find((method) => target.tokenEndpointAuthMethods.includes(method));
  if (target.registrationEndpoint === undefined || requested === undefined) {
    return err({
      code: "oauth_target_unsupported",
      detail: "The target offers no client registration this client can use.",
      cause: { issuer: target.issuer },
    });
  }
  const url = checkOAuthUrl(context, target.registrationEndpoint, "registration endpoint");
  if (!url.isOk) return url;
  const response = await sendOAuthRequest(context, {
    url: url.value,
    method: "POST",
    json: registrationRequestOf(input, requested),
    signal: input.signal,
  });
  if (!response.isOk) return response;
  if (response.value.status !== 201 && response.value.status !== 200) {
    return err(tokenErrorOf(response.value, target.issuer));
  }
  const registration = usableRegistrationOf(input, requested, response.value.body);
  if (registration === undefined) return malformed(target.issuer);
  return credentialsOf(context, input, registration);
}

/** The client metadata sent to the registration endpoint. */
function registrationRequestOf(input: IRegisterClientArgs, method: IOAuthClientAuthMethod): unknown {
  const scopes = input.scopes ?? input.target.scopes;
  return {
    client_name: input.clientName,
    redirect_uris: input.redirectUris,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: method,
    ...(scopes === undefined || scopes.length === 0 ? {} : { scope: scopes.join(" ") }),
  };
}

/** The registration of the answer, or `undefined` when it is malformed or unusable. */
function usableRegistrationOf(
  input: IRegisterClientArgs,
  requested: IOAuthClientAuthMethod,
  body: unknown,
): IUsableRegistration | undefined {
  const parsed = registrationResponseSchema.safeParse(body);
  if (!parsed.success || !keepsRequest(input, parsed.data)) return undefined;
  const { client_id: clientId, client_secret: secret, client_secret_expires_at: expiresAt } = parsed.data;
  const named = parsed.data.token_endpoint_auth_method ?? requested;
  const method = AUTH_METHODS.find(
    (known) => known === named && input.target.tokenEndpointAuthMethods.includes(known),
  );
  if (method === undefined || (method !== "none") !== (secret !== undefined)) return undefined;
  return {
    clientId,
    method,
    ...(secret === undefined ? {} : { clientSecret: secret }),
    ...(expiresAt === undefined ? {} : { clientSecretExpiresAt: expiresAt }),
  };
}

/**
 * Whether the registration echoes the redirect URIs, keeps the code and
 * refresh grants (when it lists grants) and the code response type.
 */
function keepsRequest(
  input: IRegisterClientArgs,
  registration: z.infer<typeof registrationResponseSchema>,
): boolean {
  const { redirect_uris: redirectUris, grant_types: grants, response_types: responseTypes } = registration;
  return (
    redirectUris !== undefined &&
    input.redirectUris.every((uri) => redirectUris.includes(uri)) &&
    (grants === undefined || (grants.includes("authorization_code") && grants.includes("refresh_token"))) &&
    (responseTypes ?? ["code"]).includes("code")
  );
}

/** The credentials of a usable registration, its client secret encrypted. */
function credentialsOf(
  context: IOAuthContext,
  input: IRegisterClientArgs,
  registration: IUsableRegistration,
): IResult<IOAuthClientCredentials, IError> {
  const { issuer } = input.target;
  const { clientId, clientSecret: secret, clientSecretExpiresAt: expiresAt } = registration;
  const ciphertext =
    secret === undefined
      ? undefined
      : encryptSecret({
          keyRing: context.keyRing,
          plaintext: secret,
          associatedData: clientSecretAssociatedDataOf(input.tenantId, issuer, clientId),
        });
  if (ciphertext !== undefined && !ciphertext.isOk) return ciphertext;
  return ok({
    issuer,
    clientId,
    tokenEndpointAuthMethod: registration.method,
    ...(ciphertext === undefined ? {} : { clientSecret: { ciphertext: ciphertext.value } }),
    ...(expiresAt === undefined || expiresAt === 0
      ? {}
      : { clientSecretExpiresAt: new Date(expiresAt * 1000) }),
  });
}

/** The error for a registration the flow cannot use. */
function malformed(issuer: string): IResult<never, IError<"oauth_target_rejected">> {
  return err({
    code: "oauth_target_rejected",
    detail: "The target's registration is malformed or unusable.",
    cause: { issuer },
  });
}
