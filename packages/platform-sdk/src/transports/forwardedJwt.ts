import { ok } from "@fundusstack/core";
import { readTokenClaims } from "../http/readTokenClaims.ts";
import type { PlatformTransport } from "../interfaces/PlatformTransport.ts";

/**
 * The transport for calls on behalf of the caller (ADR G-0012 §5.1): the
 * product forwards the JWT of the request it is handling, after verifying
 * it. That JWT lives 60 seconds and cannot be renewed, so a client with
 * this transport belongs to one request.
 *
 * @deprecated Policy § 9.7 (1) forbids sending on a received JWT: use
 * `createServiceCredentials(…).exchange(receivedJwt)`. This transport and
 * the platform's acceptance of forwarded JWTs go away with FUN-190 part B.
 */
export function forwardedJwt(jwt: string): PlatformTransport {
  const claims = readTokenClaims(jwt);
  const credential = claims.isOk
    ? ok({ token: jwt, issuer: claims.value.iss, tenantId: claims.value.tenantId })
    : claims;
  return { credential: async () => credential };
}
