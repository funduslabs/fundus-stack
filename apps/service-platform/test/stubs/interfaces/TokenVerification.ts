import type { JWTPayload } from "jose";

/**
 * Outcome of checking a bearer token the stub product received: either a
 * platform JWT whose signature and issuer check out against the platform's
 * JWKS, or the reason it does not.
 */
export type TokenVerification =
  | { readonly status: "valid"; readonly claims: JWTPayload }
  | { readonly status: "invalid"; readonly reason: string };
