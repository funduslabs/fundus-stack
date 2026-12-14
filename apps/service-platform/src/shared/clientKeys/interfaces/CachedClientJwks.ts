import type { ClientJwks } from "./ClientJwks.ts";

/**
 * Fetched keys and when they were fetched.
 */
export interface CachedClientJwks {
  /** The keys. */
  readonly jwks: ClientJwks;
  /** Milliseconds since the epoch. */
  readonly fetchedAt: number;
}
