import type {
  IMailpitEndpoint,
  IPostgresEndpoint,
  ISpiceDbEndpoint,
  IValkeyEndpoint,
} from "@fundusstack/testing";
import type { StartedTestContainer } from "testcontainers";

/**
 * The data stores of one worker and how to reach them: its database on the
 * run's PostgreSQL, its SpiceDB, its database of the run's Valkey, and the
 * run's Mailpit.
 */
export interface StartedContainers {
  /** PostgreSQL, with the worker's database. */
  readonly postgres: IPostgresEndpoint;
  /** SpiceDB with the in-memory datastore, the worker's own. */
  readonly spiceDb: ISpiceDbEndpoint;
  /** Valkey, at the worker's database. */
  readonly valkey: IValkeyEndpoint;
  /** Mailpit (SMTP and HTTP API). */
  readonly mailpit: IMailpitEndpoint;
  /** The PostgreSQL container, paused by readiness scenarios, which run alone (`@exclusive`). */
  readonly postgresContainerId: string;
  /** The SpiceDB container, paused by readiness scenarios. */
  readonly spiceDbContainerId: string;
  /** The worker's own containers, stopped at the end of its run. */
  readonly containers: readonly StartedTestContainer[];
}
