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
  /**
   * Whether the gateway refuses all private networks for this call, besides
   * what it always refuses, and presents no client certificate of the
   * tenant: for a URL that someone without an account entered, such as the
   * `jwks_uri` of an open client registration. Default `false`.
   */
  readonly shouldRefusePrivateNetworks?: boolean;
  /**
   * The slug of a customer service of the tenant whose server the URL
   * names: the gateway then trusts the certificate authority of its
   * registration for the server certificate, besides the public ones, and
   * refuses a URL whose origin is not the registered one.
   */
  readonly customerService?: string;
}
