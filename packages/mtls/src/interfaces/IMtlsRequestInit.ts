/** What a request of `IMtlsFetch` may set besides its URL. */
export interface IMtlsRequestInit {
  /** The method; `GET` when absent. */
  readonly method?: string;
  /** The request headers. */
  readonly headers?: Headers | Readonly<Record<string, string>>;
  /** The request body. */
  readonly body?: string | Uint8Array<ArrayBuffer>;
  /** Cancels the request. */
  readonly signal?: AbortSignal;
  /** What to do with a redirect; `follow` when absent. */
  readonly redirect?: "follow" | "manual" | "error";
}
