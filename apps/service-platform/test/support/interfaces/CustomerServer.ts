/** A customer's server of a scenario that answers only clients of one tenant's authority. */
export interface CustomerServer {
  /** Its base URL, `https://<name>.test.internal:<port>`, or `https://localhost:<port>` in the gateway's network. */
  readonly url: string;
  /** The port it listens on. */
  readonly port: number;
  /** The authority of its server certificate, as PEM. */
  readonly authority: string;
  /**
   * What it received last: the common name of the client certificate, the
   * method, the path, the bearer token, every header and the body.
   */
  readonly lastRequest: () => Promise<
    | {
        readonly clientName: string;
        readonly method: string;
        readonly path: string;
        readonly token: string;
        readonly headers: Readonly<Record<string, string | string[] | undefined>>;
        readonly body: string;
      }
    | undefined
  >;
  /** How many requests it received. */
  readonly requests: () => Promise<number>;
  /**
   * The common name of the client certificate of each handshake it
   * completed, whether or not a request followed. Clients without a
   * certificate of the trusted authority complete none.
   */
  readonly clients: () => Promise<readonly string[]>;
  /** Stops it. */
  readonly close: () => Promise<void>;
}
