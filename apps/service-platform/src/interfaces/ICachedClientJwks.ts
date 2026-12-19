import type { IClientJwks } from "./IClientJwks.ts";

/**
 * Fetched keys and when they were fetched.
 */
export interface ICachedClientJwks {
  /** The keys. */
  readonly jwks: IClientJwks;
  /** Milliseconds since the epoch. */
  readonly fetchedAt: number;
}
