/** A customer's server of a scenario that answers only clients of one tenant's authority. */
export interface CustomerServer {
  /** Its base URL, `https://<address>:<port>`, or `https://localhost:<port>` when it listens on every address. */
  readonly url: string;
  /** The port it listens on. */
  readonly port: number;
  /** The authority of its server certificate, as PEM. */
  readonly authority: string;
  /** What it received last: the common name of the client certificate, the path and the bearer token. */
  readonly lastRequest: () =>
    | { readonly clientName: string; readonly path: string; readonly token: string }
    | undefined;
  /** How many connections it accepted, whether or not they became a request. */
  readonly connections: () => number;
  /** Stops it. */
  readonly close: () => Promise<void>;
}
