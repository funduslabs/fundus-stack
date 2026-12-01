import { readTokenClaims } from "../http/readTokenClaims.ts";
import type { CredentialTransport } from "../interfaces/CredentialTransport.ts";

/**
 * The transport for calls on behalf of the caller (ADR G-0012 §5.1): the
 * product forwards the JWT of the request it is handling, after verifying
 * it. That JWT lives 60 seconds and cannot be renewed, so a client with
 * this transport belongs to one request.
 */
export function forwardedJwt(jwt: string): CredentialTransport {
  const claims = readTokenClaims(jwt);
  const credential = { token: jwt, issuer: claims.iss, tenantId: claims.tenantId };
  return { credential: async () => credential };
}
