/** What a call through the way out may set besides its URL. */
export interface IWayOutRequestInit {
  /** The method; `GET` when absent. */
  readonly method?: string;
  /** The request headers, passed to the target unchanged, credentials included. */
  readonly headers?: Headers | Readonly<Record<string, string>>;
  /** The request body; a stream is sent while the answer can already be read. */
  readonly body?: string | Uint8Array<ArrayBuffer> | ReadableStream<Uint8Array>;
  /** Cancels the request and its answer. */
  readonly signal?: AbortSignal;
  /**
   * What a redirect of the target is. It is never followed: `manual` (the
   * default) returns the answer as it is, `error` fails the call.
   */
  readonly redirect?: "manual" | "error";
}
