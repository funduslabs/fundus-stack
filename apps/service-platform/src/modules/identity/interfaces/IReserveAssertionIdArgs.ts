/**
 * The replay record of a client assertion.
 */
export interface IReserveAssertionIdArgs {
  /** Identifies tenant, client and `jti`. */
  readonly key: string;
  /** Milliseconds until the record expires. */
  readonly ttlMs: number;
}
