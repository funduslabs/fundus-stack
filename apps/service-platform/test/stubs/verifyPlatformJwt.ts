import {
  createPlatformJwtVerifier,
  type PlatformJwtVerification,
  type PlatformJwtVerifier,
} from "@funduslabs/server";
import { testBaseHost } from "../support/testBaseHost.ts";
import { fetchServiceJson } from "./fetchServiceJson.ts";
import type { PlatformJwtInput } from "./interfaces/PlatformJwtInput.ts";

/** The public URL of the test installation, its base host; tenant issuers are its subdomains. */
const TEST_BASE_URL = `http://${testBaseHost}`;

/** `durations.jwksMaxAge` of the test configuration, which the product cache must not exceed. */
const TEST_JWKS_MAX_AGE_MS = 1_000;

/** Shortest time between two reads of the JWKS, short so that rotated keys are picked up within a scenario. */
const TEST_JWKS_REFRESH_INTERVAL_MS = 200;

/** The verifier of each product slug, created on its first request and kept, as a product does. */
const verifiers = new Map<string, PlatformJwtVerifier>();

/**
 * Verifies a platform JWT the way a product does, with
 * `createPlatformJwtVerifier` of `@funduslabs/server`: the JWKS is
 * fetched from the local service on the base host and cached for the
 * test's `jwksMaxAge`, the issuer must be a tenant of the test base host
 * and `aud` the product slug.
 */
export function verifyPlatformJwt(input: PlatformJwtInput): Promise<PlatformJwtVerification> {
  let verifier = verifiers.get(input.product);
  if (verifier === undefined) {
    verifier = createPlatformJwtVerifier({
      platformUrl: TEST_BASE_URL,
      issuers: { mode: "multi", baseUrl: TEST_BASE_URL },
      audience: input.product,
      jwksMaxAgeMs: TEST_JWKS_MAX_AGE_MS,
      jwksRefreshIntervalMs: TEST_JWKS_REFRESH_INTERVAL_MS,
      fetchJson: (url) => fetchServiceJson({ servicePort: input.servicePort, url }),
    });
    verifiers.set(input.product, verifier);
  }
  return verifier(input.token);
}
