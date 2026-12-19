import type { JSONWebKeySet, JWTPayload } from "jose";
import type { ISignArgs } from "./ISignArgs.ts";

/**
 * The fake platform's one RS256 signing key.
 */
export interface IFakeSigner {
  /** The JWKS that lists it. */
  readonly jwks: JSONWebKeySet;
  /** Signs claims and sets `jti`, `iat` and `exp`. */
  readonly sign: (input: ISignArgs) => Promise<string>;
  /** Verifies a JWT's signature, expiry and audience; `undefined` when it is not valid. */
  readonly verify: (token: string, audience: string) => Promise<JWTPayload | undefined>;
}
