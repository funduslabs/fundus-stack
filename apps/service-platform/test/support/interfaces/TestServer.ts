import type { StartedTestContainer } from "testcontainers";

/** A server of `test/containers/testServer.mjs` and what it recorded. */
export interface TestServer {
  /** Its name on the run's network (`<name>.test.internal`), or `localhost` in another container's network. */
  readonly host: string;
  /** The port it listens on. */
  readonly port: number;
  /** The records it wrote, oldest first: `{ client }` per TLS handshake, `{ request }` per request. */
  readonly records: () => Promise<readonly Readonly<Record<string, unknown>>[]>;
  /** The container. */
  readonly container: StartedTestContainer;
}
