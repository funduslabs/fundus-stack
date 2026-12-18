import type { StartedTestContainer } from "testcontainers";

/** A server in a container that serves the public keys of one application. */
export interface JwksServer {
  /** URL of the JWKS on the run's network. */
  readonly url: string;
  /** The container, stopped after the scenario. */
  readonly container: StartedTestContainer;
}
