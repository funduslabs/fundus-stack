import type { TestServer } from "./TestServer.ts";

/** A customer's server of a scenario that answers only clients of one tenant's authority. */
export interface CustomerServer {
  /** Its name and its container. */
  readonly server: TestServer;
  /** Its base URL, `https://<name>.test.internal:<port>`, or `https://localhost:<port>` in the proxy's network. */
  readonly url: string;
  /** The port it listens on. */
  readonly port: number;
  /** The authority of its server certificate, as PEM. */
  readonly authority: string;
  /**
   * What it received last, apart from requests of its manifest: the common name of the client certificate, the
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
  /** How many requests it received, those of its manifest not counted. */
  readonly requests: () => Promise<number>;
  /** What it received last for its manifest, like `lastRequest`. */
  readonly lastManifestRequest: CustomerServer["lastRequest"];
  /** Answers this JSON as its manifest (`{slug}` stands for the first segment of the path), or `404` with `undefined`. */
  readonly serveManifest: (content: string | undefined) => Promise<void>;
  /**
   * The common name of the client certificate of each handshake it
   * completed, whether or not a request followed. Clients without a
   * certificate of the trusted authority complete none.
   */
  readonly clients: () => Promise<readonly string[]>;
  /** Stops it. */
  readonly close: () => Promise<void>;
}
