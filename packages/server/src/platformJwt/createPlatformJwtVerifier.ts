import { decodeProtectedHeader, jwtVerify } from "jose";
import { createIssuerCheck } from "./createIssuerCheck.ts";
import { createJwksCache } from "./createJwksCache.ts";
import { fetchJsonDocument } from "./fetchJsonDocument.ts";
import type { PlatformJwtVerification } from "./interfaces/PlatformJwtVerification.ts";
import type { PlatformJwtVerifier } from "./interfaces/PlatformJwtVerifier.ts";
import type { PlatformJwtVerifierInput } from "./interfaces/PlatformJwtVerifierInput.ts";
import { platformJwksPath } from "./platformJwksPath.ts";
import { platformJwtClaimsSchema } from "./platformJwtClaimsSchema.ts";

/** Default of `jwksMaxAgeMs`: the platform's default `durations.jwksMaxAge`. */
const DEFAULT_JWKS_MAX_AGE_MS = 300_000;

/** Default of `jwksRefreshIntervalMs`. */
const DEFAULT_JWKS_REFRESH_INTERVAL_MS = 30_000;

/** Longest lifetime of a platform JWT, `exp` minus `iat` (ADR G-0012 §4). */
const MAX_LIFETIME_SECONDS = 60;

/** Clock skew between platform and product that is tolerated, in seconds. */
const CLOCK_TOLERANCE_SECONDS = 5;

/**
 * Creates the verifier of the platform JWT a product receives with every
 * request (ADR G-0011 §6.7, ADR G-0012 §4). It trusts only the configured
 * platform: the keys come from its JWKS (`platformUrl`, by default the
 * base URL of `issuers`), cached (see
 * `jwksMaxAgeMs`, `jwksRefreshIntervalMs`); `iss` must be one of the
 * platform's tenant issuers, `aud` the product slug, `typ` `JWT`, the
 * signature RS256 by a listed key, and the token current and issued for
 * at most 60 seconds, with `sub`, `principalType`, `tenantId`, `jti` and
 * `iat`. Never throws.
 */
export function createPlatformJwtVerifier(input: PlatformJwtVerifierInput): PlatformJwtVerifier {
  const isPlatformIssuer = createIssuerCheck(input.issuers);
  const jwks = createJwksCache({
    url: new URL(platformJwksPath, input.platformUrl ?? input.issuers.baseUrl),
    fetchJson: input.fetchJson ?? fetchJsonDocument,
    maxAgeMs: input.jwksMaxAgeMs ?? DEFAULT_JWKS_MAX_AGE_MS,
    refreshIntervalMs: input.jwksRefreshIntervalMs ?? DEFAULT_JWKS_REFRESH_INTERVAL_MS,
  });
  return async (token): Promise<PlatformJwtVerification> => {
    try {
      const header = decodeProtectedHeader(token);
      if (header.alg !== "RS256") return { status: "invalid", reason: "the token is not signed with RS256" };
      if (header.kid === undefined) return { status: "invalid", reason: "the token has no kid" };
      const lookup = await jwks.keyOf(header.kid);
      if (lookup.status === "unavailable") return lookup;
      if (lookup.status === "unknown") return { status: "invalid", reason: "the JWKS does not list the kid" };
      const { payload } = await jwtVerify(token, lookup.key, {
        algorithms: ["RS256"],
        typ: "JWT",
        audience: input.audience,
        requiredClaims: ["exp", "iat"],
        maxTokenAge: MAX_LIFETIME_SECONDS,
        clockTolerance: CLOCK_TOLERANCE_SECONDS,
      });
      const claims = platformJwtClaimsSchema.safeParse(payload);
      if (!claims.success) return { status: "invalid", reason: "the claims are not those of a platform JWT" };
      if (!isPlatformIssuer(claims.data.iss))
        return { status: "invalid", reason: "the issuer is not the platform" };
      if (claims.data.aud !== input.audience)
        return { status: "invalid", reason: "the audience is not this product" };
      if (claims.data.exp - claims.data.iat > MAX_LIFETIME_SECONDS) {
        return { status: "invalid", reason: "the token lives longer than 60 seconds" };
      }
      return { status: "valid", claims: claims.data };
    } catch (error) {
      return { status: "invalid", reason: error instanceof Error ? error.message : String(error) };
    }
  };
}
