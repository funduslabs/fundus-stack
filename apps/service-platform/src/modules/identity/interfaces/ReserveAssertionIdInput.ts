/**
 * The replay record of a client assertion.
 */
export interface ReserveAssertionIdInput {
  /** Identifies tenant, client and `jti`. */
  readonly key: string;
  /** Milliseconds until the record expires. */
  readonly ttlMs: number;
}
