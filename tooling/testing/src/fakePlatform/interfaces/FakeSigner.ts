import type { JSONWebKeySet, JWTPayload } from "jose";
import type { SignInput } from "./SignInput.ts";

/**
 * The fake platform's one RS256 signing key.
 */
export interface FakeSigner {
  /** The JWKS that lists it. */
  readonly jwks: JSONWebKeySet;
  /** Signs claims and sets `jti`, `iat` and `exp`. */
  readonly sign: (input: SignInput) => Promise<string>;
  /** Verifies a JWT's signature, expiry and audience; `undefined` when it is not valid. */
  readonly verify: (token: string, audience: string) => Promise<JWTPayload | undefined>;
}
