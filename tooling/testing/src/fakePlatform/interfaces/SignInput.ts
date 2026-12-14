import type { JWTPayload } from "jose";

/**
 * Input of `FakeSigner.sign`.
 */
export interface SignInput {
  /** The claims besides `jti`, `iat` and `exp`. */
  readonly claims: JWTPayload;
  /** The `typ` header, `at+jwt` for every JWT that authenticates a call. */
  readonly type: string;
  /** Seconds until `exp`. */
  readonly lifetimeSeconds: number;
}
