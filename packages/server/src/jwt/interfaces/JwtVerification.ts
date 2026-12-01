import type { JWTPayload } from "jose";

/**
 * Outcome of verifying a JWT: its claims, or why it was refused.
 */
export type JwtVerification =
  | { readonly status: "valid"; readonly claims: JWTPayload }
  | { readonly status: "invalid"; readonly reason: string };
