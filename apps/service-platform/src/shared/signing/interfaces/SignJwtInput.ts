import type { JWTPayload } from "jose";

/**
 * A JWT for `signPlatformJwt` to sign.
 */
export interface SignJwtInput {
  /** The claims besides `jti`, `iat` and `exp`, which are set. */
  readonly claims: JWTPayload;
  /** The `typ` header: `JWT` for the product JWT, `at+jwt` for product credentials. */
  readonly type: "JWT" | "at+jwt";
  /** Lifetime in seconds. */
  readonly lifetimeSeconds: number;
}
