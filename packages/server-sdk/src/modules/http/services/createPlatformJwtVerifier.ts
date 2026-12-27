import { attempt } from "@fundusstack/platform-sdk/core";
import { decodeProtectedHeader, jwtVerify } from "jose";
import { createJwksCache } from "./createJwksCache.ts";
import { fetchJsonDocument } from "./fetchJsonDocument.ts";
import type { IJwksCache } from "../interfaces/IJwksCache.ts";
import type { IPlatformJwtVerification } from "../interfaces/IPlatformJwtVerification.ts";
import type { IPlatformJwtVerifier } from "../interfaces/IPlatformJwtVerifier.ts";
import type { ICreatePlatformJwtVerifierArgs } from "../interfaces/ICreatePlatformJwtVerifierArgs.ts";
import { PLATFORM_JWKS_PATH } from "../constants/PLATFORM_JWKS_PATH.ts";
import { platformJwtClaimsSchema } from "../schemas/platformJwtClaimsSchema.ts";

/** Default of `jwksMaxAgeMs`: the platform's default `durations.jwksMaxAge`. */
const DEFAULT_JWKS_MAX_AGE_MS = 300_000;

/** Default of `jwksRefreshIntervalMs`. */
const DEFAULT_JWKS_REFRESH_INTERVAL_MS = 30_000;

/** Longest lifetime of a platform JWT, `exp` minus `iat`. */
const MAX_LIFETIME_SECONDS = 60;

/** Clock skew between platform and product that is tolerated, in seconds. */
const CLOCK_TOLERANCE_SECONDS = 5;

/**
 * Creates the verifier of the platform JWT a product receives with every
 * request. It trusts only the configured
 * platform: the keys come from its JWKS (`platformUrl`), cached (see
 * `jwksMaxAgeMs`, `jwksRefreshIntervalMs`); `iss` must be the issuer of the
 * tenant `tenantId` names or, without one, of the operator address
 * (`issuers`), `aud` the product slug, `typ` `at+jwt`, the signature RS256 by
 * a listed key, and the token current and issued for at most 60 seconds,
 * with `sub`, `client_id`, `jti` and `iat`. Never throws.
 *
 * @param input - The issuers, the product slug, the platform URL and how long the JWKS is cached.
 * @returns A function that checks one token and returns its claims, or `invalid` or `unavailable`.
 */
export function createPlatformJwtVerifier(input: ICreatePlatformJwtVerifierArgs): IPlatformJwtVerifier {
  const { fetchJson } = input;
  const jwks = createJwksCache({
    url: new URL(PLATFORM_JWKS_PATH, input.platformUrl),
    fetchJson: fetchJson === undefined ? fetchJsonDocument : (url) => attempt(() => fetchJson(url)),
    maxAgeMs: input.jwksMaxAgeMs ?? DEFAULT_JWKS_MAX_AGE_MS,
    refreshIntervalMs: input.jwksRefreshIntervalMs ?? DEFAULT_JWKS_REFRESH_INTERVAL_MS,
  });
  return async (token): Promise<IPlatformJwtVerification> => {
    const verification = await attempt(() => verify(token, input, jwks));
    if (verification.isOk) return verification.value;
    const { error } = verification;
    return { status: "invalid", reason: error instanceof Error ? error.message : String(error) };
  };
}

/** Verifies a platform JWT; `jose` throws for a malformed token or a bad signature. */
async function verify(
  token: string,
  input: ICreatePlatformJwtVerifierArgs,
  jwks: IJwksCache,
): Promise<IPlatformJwtVerification> {
  const header = decodeProtectedHeader(token);
  if (header.alg !== "RS256") return { status: "invalid", reason: "the token is not signed with RS256" };
  if (header.kid === undefined) return { status: "invalid", reason: "the token has no kid" };
  const lookup = await jwks.keyOf(header.kid);
  if (lookup.status === "unavailable") return lookup;
  if (lookup.status === "unknown") return { status: "invalid", reason: "the JWKS does not list the kid" };
  const { payload } = await jwtVerify(token, lookup.key, {
    algorithms: ["RS256"],
    typ: "at+jwt",
    audience: input.audience,
    requiredClaims: ["exp", "iat"],
    maxTokenAge: MAX_LIFETIME_SECONDS,
    clockTolerance: CLOCK_TOLERANCE_SECONDS,
  });
  const claims = platformJwtClaimsSchema.safeParse(payload);
  if (!claims.success) return { status: "invalid", reason: "the claims are not those of a platform JWT" };
  const issuer = await issuerOf(input.issuers, claims.data.tenantId);
  if (issuer.status === "unavailable") return issuer;
  if (claims.data.iss !== issuer.issuer)
    return { status: "invalid", reason: "the issuer is not the issuer of the tenant" };
  if (claims.data.aud !== input.audience)
    return { status: "invalid", reason: "the audience is not this product" };
  if (claims.data.exp - claims.data.iat > MAX_LIFETIME_SECONDS) {
    return { status: "invalid", reason: "the token lives longer than 60 seconds" };
  }
  return { status: "valid", claims: claims.data };
}

/**
 * The issuer a token of this tenant must name, of the operator address
 * without a tenant, or `unavailable` when the lookup failed.
 */
async function issuerOf(
  issuers: ICreatePlatformJwtVerifierArgs["issuers"],
  tenantId: string | undefined,
): Promise<
  | { readonly status: "found"; readonly issuer: string | undefined }
  | { readonly status: "unavailable"; readonly cause: unknown }
> {
  if (tenantId === undefined) return { status: "found", issuer: issuers.operatorIssuer };
  const issuer = await attempt(() => issuers.issuerOf(tenantId));
  return issuer.isOk
    ? { status: "found", issuer: issuer.value }
    : { status: "unavailable", cause: issuer.error };
}
