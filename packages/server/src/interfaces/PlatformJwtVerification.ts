import type { PlatformJwtClaims } from "./PlatformJwtClaims.ts";

/**
 * Outcome of verifying a platform JWT: its claims; `invalid` with the
 * reason when the token is refused; `unavailable` with the caught error when
 * the platform's JWKS could not be read, so the token could not be checked
 * at all.
 */
export type PlatformJwtVerification =
  | { readonly status: "valid"; readonly claims: PlatformJwtClaims }
  | { readonly status: "invalid"; readonly reason: string }
  | { readonly status: "unavailable"; readonly cause: unknown };
