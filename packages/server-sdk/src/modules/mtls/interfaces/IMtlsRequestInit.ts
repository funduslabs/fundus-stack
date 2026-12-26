/** What a request of `IMtlsFetch` may set besides its URL. */
export interface IMtlsRequestInit {
  /** The method; `GET` when absent. */
  readonly method?: string;
  /** The request headers. */
  readonly headers?: Headers | Readonly<Record<string, string>>;
  /** The request body; a stream is sent while the answer can already be read, and needs `duplex`. */
  readonly body?: string | Uint8Array<ArrayBuffer> | ReadableStream<Uint8Array>;
  /** `half` with a body that is a stream. */
  readonly duplex?: "half";
  /** Cancels the request. */
  readonly signal?: AbortSignal;
  /** What to do with a redirect; `follow` when absent. */
  readonly redirect?: "follow" | "manual" | "error";
}
