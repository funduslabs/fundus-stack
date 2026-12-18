/**
 * What a route handler returns; `createResponseMiddleware` writes it as the
 * HTTP response.
 */
export interface IOperationResult {
  /** A documented status of the operation. */
  readonly status: number;
  /** The response document; omitted for responses without a body (`204`, redirects). */
  readonly document?: unknown;
  /** Extra response headers (`Location`, `Cache-Control`). An `ETag` here replaces the computed one. */
  readonly headers?: Readonly<Record<string, string>>;
  /** `Set-Cookie` values, one per cookie (session and sign-in cookies). */
  readonly cookies?: readonly string[];
  /** A streamed body instead of a document (`text/event-stream`). */
  readonly stream?: ReadableStream<Uint8Array>;
}
