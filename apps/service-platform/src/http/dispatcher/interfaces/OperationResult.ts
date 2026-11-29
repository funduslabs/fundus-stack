/**
 * What a handler returns; the dispatcher writes it as the HTTP response.
 */
export interface OperationResult {
  /** A documented status of the operation. */
  readonly status: number;
  /** The response document; omitted for responses without a body (`204`, redirects). */
  readonly document?: unknown;
  /** Extra response headers (`Location`, `Cache-Control`). An `ETag` here replaces the computed one. */
  readonly headers?: Readonly<Record<string, string>>;
}
