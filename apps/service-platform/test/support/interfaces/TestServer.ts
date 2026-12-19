import type { StartedTestContainer } from "testcontainers";

/** A server of `test/containers/testServer.mjs` and what it recorded. */
export interface TestServer {
  /** Its name on the run's network (`<name>.test.internal`), or `localhost` in another container's network. */
  readonly host: string;
  /** The port it listens on. */
  readonly port: number;
  /**
   * The records it wrote, oldest first: `{ client }` per TLS handshake, `{ manifest }` per request of a
   * customer server's manifest, `{ request }` per other request.
   */
  readonly records: () => Promise<readonly Readonly<Record<string, unknown>>[]>;
  /** Makes a customer server answer this JSON as its manifest, or `404` with `undefined`. */
  readonly serveManifest: (content: string | undefined) => Promise<void>;
  /** The container. */
  readonly container: StartedTestContainer;
}
