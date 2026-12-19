import type { StartedTestContainer } from "testcontainers";

/** A request to the token endpoint of a provider, as the provider recorded it. */
export interface TokenRequest {
  /** The path, `/<name>/token`. */
  readonly path: string;
  /** The client id the request named. */
  readonly clientId: string;
  /** `client_secret_basic` or `client_secret_post`. */
  readonly authentication: string;
}

/**
 * The identity providers of a scenario (`testServer.mjs`, role `oidc`):
 * every first path segment below `url` is a provider of its own.
 */
export interface IdentityProviderServer {
  /** The base URL on the run's network; `<url>/<name>` is the issuer of the provider `name`. */
  readonly url: string;
  /** The requests to the token endpoints, oldest first: path, client id and how the client authenticated. */
  readonly tokenRequests: () => Promise<readonly TokenRequest[]>;
  /** The container, stopped after the scenario. */
  readonly container: StartedTestContainer;
}
