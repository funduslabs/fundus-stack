import type { JWTPayload } from "jose";

/**
 * A JWT for `signPlatformJwt` to sign.
 */
export interface ISignPlatformJwtArgs {
  /** The claims besides `jti`, `iat` and `exp`, which are set. */
  readonly claims: JWTPayload;
  /** The `typ` header: `at+jwt` for service JWTs, `JWT` for ID tokens. */
  readonly type: "JWT" | "at+jwt";
  /** Lifetime in seconds. */
  readonly lifetimeSeconds: number;
}
