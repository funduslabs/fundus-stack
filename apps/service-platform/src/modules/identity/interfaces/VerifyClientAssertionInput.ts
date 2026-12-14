import type { JWTVerifyGetKey } from "jose";

/**
 * A client assertion to verify against the keys its client registered.
 */
export interface VerifyClientAssertionInput {
  /** The signed assertion. */
  readonly assertion: string;
  /** The client, which must be its `iss` and `sub`. */
  readonly clientId: string;
  /** The tenant the client belongs to; part of the replay record. */
  readonly tenantId: string;
  /** The client's public keys. */
  readonly keys: JWTVerifyGetKey;
  /** The values `aud` may have: the issuer and the URL of the called endpoint. */
  readonly audiences: readonly string[];
}
