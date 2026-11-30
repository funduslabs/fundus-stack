import { type JwtVerification, verifyJwtOfIssuer } from "@fundusstack/server";
import { fetchServiceJson } from "./fetchServiceJson.ts";
import type { PlatformJwtInput } from "./interfaces/PlatformJwtInput.ts";

/**
 * Verifies a platform JWT the way a product does, with
 * `verifyJwtOfIssuer` of `@fundusstack/server`: issuer metadata and JWKS
 * are fetched from the local service, with the issuer's host as `Host`.
 */
export function verifyPlatformJwt(input: PlatformJwtInput): Promise<JwtVerification> {
  return verifyJwtOfIssuer({
    token: input.token,
    fetchJson: (url) => fetchServiceJson({ servicePort: input.servicePort, url }),
  });
}
