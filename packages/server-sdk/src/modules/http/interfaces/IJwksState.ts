import type { CryptoKey } from "jose";

/**
 * The keys of a JWKS cache and when they were read, last tried and last
 * failed, in milliseconds since the epoch.
 */
export interface IJwksState {
  /** The keys of the last good read, by `kid`. */
  readonly keys: ReadonlyMap<string, CryptoKey>;
  /** When the keys were read. */
  readonly readAt: number;
  /** When the last read began. */
  readonly attemptedAt: number;
  /** When the last read failed. */
  readonly failedAt: number;
  /** Why the last failed read failed. */
  readonly failure?: unknown;
}
