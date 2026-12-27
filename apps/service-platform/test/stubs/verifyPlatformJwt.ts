import {
  createPlatformJwtVerifier,
  type IPlatformJwtVerification,
  type IPlatformJwtVerifier,
} from "@fundusstack/server-sdk/http";
import { testBaseHost } from "../support/testBaseHost.ts";
import { fetchServiceJson } from "./fetchServiceJson.ts";
import { testTenantIssuerOf } from "./testTenantIssuers.ts";
import type { PlatformJwtInput } from "./interfaces/PlatformJwtInput.ts";

/** `durations.jwksMaxAge` of the test configuration, which the product cache must not exceed. */
const TEST_JWKS_MAX_AGE_MS = 1_000;

/** Shortest time between two reads of the JWKS, short so that rotated keys are picked up within a scenario. */
const TEST_JWKS_REFRESH_INTERVAL_MS = 200;

/** The verifier of each product slug, created on its first request and kept, as a product does. */
const verifiers = new Map<string, IPlatformJwtVerifier>();

/**
 * Verifies a platform JWT the way a product does, with
 * `createPlatformJwtVerifier` of `@fundusstack/server-sdk/http`: the JWKS is
 * fetched from the local service on the operator address and cached for the
 * test's `jwksMaxAge`, the issuer must be the one of the tenant `tenantId`
 * names, or the operator address for a token without one (the service of the
 * operators `operator`), and `aud` the product slug.
 */
export function verifyPlatformJwt(input: PlatformJwtInput): Promise<IPlatformJwtVerification> {
  let verifier = verifiers.get(input.product);
  if (verifier === undefined) {
    verifier = createPlatformJwtVerifier({
      issuers: {
        issuerOf: testTenantIssuerOf,
        operatorIssuer: `http://${testBaseHost}:${input.servicePort}/`,
      },
      platformUrl: `http://${testBaseHost}:${input.servicePort}`,
      audience: input.product,
      jwksMaxAgeMs: TEST_JWKS_MAX_AGE_MS,
      jwksRefreshIntervalMs: TEST_JWKS_REFRESH_INTERVAL_MS,
      fetchJson: (url) => fetchServiceJson({ servicePort: input.servicePort, url }),
    });
    verifiers.set(input.product, verifier);
  }
  return verifier(input.token);
}
