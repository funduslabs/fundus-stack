import type { IClientRegistrationResponse } from "../interfaces/IClientRegistrationResponse.ts";
import type { IRegisteredApplication } from "../interfaces/IRegisteredApplication.ts";

/**
 * The registration response (RFC 7591 §3.2.1): the stored metadata with
 * its defaults, the `client_id`, and the secret of a confidential client.
 *
 * @param registered - The stored application and, for a confidential client, its new secret.
 * @returns The body of the registration response.
 */
export function toClientRegistrationResponse(
  registered: IRegisteredApplication,
): IClientRegistrationResponse {
  const { application, secret } = registered;
  return {
    client_id: application.id,
    client_id_issued_at: Math.floor(application.createdAt.getTime() / 1000),
    client_name: application.clientName,
    redirect_uris: [...application.redirectUris],
    grant_types: [...application.grantTypes],
    response_types: ["code"],
    token_endpoint_auth_method: application.tokenEndpointAuthMethod,
    ...(application.clientUri === null ? {} : { client_uri: application.clientUri }),
    ...(application.logoUri === null ? {} : { logo_uri: application.logoUri }),
    ...(application.jwks === null ? {} : { jwks: application.jwks }),
    ...(application.jwksUri === null ? {} : { jwks_uri: application.jwksUri }),
    ...(application.scope === null ? {} : { scope: application.scope }),
    ...(application.softwareId === null ? {} : { software_id: application.softwareId }),
    ...(application.softwareVersion === null ? {} : { software_version: application.softwareVersion }),
    ...(secret === undefined ? {} : { client_secret: secret, client_secret_expires_at: 0 }),
  };
}
