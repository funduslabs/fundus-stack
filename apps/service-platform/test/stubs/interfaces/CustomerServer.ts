/** A customer's server of a scenario that answers only clients of one tenant's authority. */
export interface CustomerServer {
  /** Its base URL, `https://localhost:<port>`. */
  readonly url: string;
  /** The authority of its server certificate, as PEM. */
  readonly authority: string;
  /** What it received last: the common name of the client certificate, the path and the bearer token. */
  readonly lastRequest: () =>
    | { readonly clientName: string; readonly path: string; readonly token: string }
    | undefined;
  /** Stops it. */
  readonly close: () => Promise<void>;
}
