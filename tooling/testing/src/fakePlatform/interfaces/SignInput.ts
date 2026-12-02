import type { JWTPayload } from "jose";

/**
 * Input of `FakeSigner.sign`.
 */
export interface SignInput {
  /** The claims besides `jti`, `iat` and `exp`. */
  readonly claims: JWTPayload;
  /** The `typ` header: `JWT` for product JWTs, `at+jwt` for product credentials. */
  readonly type: string;
  /** Seconds until `exp`. */
  readonly lifetimeSeconds: number;
}
