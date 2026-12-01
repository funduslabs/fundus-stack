import { type JwtVerification, verifyJwtOfIssuer } from "@funduslabs/server";
import { fetchServiceJson } from "./fetchServiceJson.ts";
import type { PlatformJwtInput } from "./interfaces/PlatformJwtInput.ts";

/**
 * Verifies a platform JWT the way a product does, with
 * `verifyJwtOfIssuer` of `@funduslabs/server`: issuer metadata and JWKS
 * are fetched from the local service, with the issuer's host as `Host`.
 */
export function verifyPlatformJwt(input: PlatformJwtInput): Promise<JwtVerification> {
  return verifyJwtOfIssuer({
    token: input.token,
    fetchJson: (url) => fetchServiceJson({ servicePort: input.servicePort, url }),
  });
}
