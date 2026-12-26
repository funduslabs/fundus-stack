import type { IResult } from "@fundusstack/platform-sdk/core";

/**
 * What `createJwksCache` needs.
 */
export interface ICreateJwksCacheArgs {
  /** URL of the JWKS. */
  readonly url: URL;
  /** Reads the JWKS document. */
  readonly fetchJson: (url: URL) => Promise<IResult<unknown, unknown>>;
  /** How long a read JWKS is used, in milliseconds. */
  readonly maxAgeMs: number;
  /** Shortest time between two reads, in milliseconds. */
  readonly refreshIntervalMs: number;
}
