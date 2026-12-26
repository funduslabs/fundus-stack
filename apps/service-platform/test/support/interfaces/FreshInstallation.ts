import type { IPostgresEndpoint, ISpiceDbEndpoint } from "@fundusstack/testing-sdk/environment";
import type { StartedTestContainer } from "testcontainers";

/**
 * The data stores of a fresh installation that a scenario starts its services
 * on: a PostgreSQL and a SpiceDB of its own, both empty, so what the services
 * do there touches neither the run's data nor other scenarios.
 */
export interface FreshInstallation {
  /** PostgreSQL with the empty database `platform`. */
  readonly postgres: IPostgresEndpoint;
  /** SpiceDB with the in-memory datastore. */
  readonly spiceDb: ISpiceDbEndpoint;
  /** Both containers, stopped after the scenario. */
  readonly containers: readonly StartedTestContainer[];
}
