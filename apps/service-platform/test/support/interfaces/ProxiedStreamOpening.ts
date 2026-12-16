/**
 * Which principal reads a streamed answer of a product, where.
 */
export interface ProxiedStreamOpening {
  /** Alias of the principal. */
  readonly principal: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** Path with query, `{name}` interpolated. */
  readonly path: string;
  /** HTTP method, `GET` when absent. */
  readonly method?: "GET" | "POST";
  /** Closes the connection once this many events arrived; absent, the stream is read to its end. */
  readonly closeAfterEvents?: number;
  /** Closes the connection after this many milliseconds, answered or not. */
  readonly closeAfterMs?: number;
}
