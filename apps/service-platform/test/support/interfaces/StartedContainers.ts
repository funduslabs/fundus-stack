import type { StartedTestContainer } from "testcontainers";
import type { MailpitEndpoint } from "./MailpitEndpoint.ts";
import type { PostgresEndpoint } from "./PostgresEndpoint.ts";
import type { SpiceDbEndpoint } from "./SpiceDbEndpoint.ts";
import type { ValkeyEndpoint } from "./ValkeyEndpoint.ts";

/**
 * The infrastructure containers of a test run and how to reach them.
 */
export interface StartedContainers {
  /** PostgreSQL. */
  readonly postgres: PostgresEndpoint;
  /** SpiceDB with the in-memory datastore. */
  readonly spiceDb: SpiceDbEndpoint;
  /** Valkey. */
  readonly valkey: ValkeyEndpoint;
  /** Mailpit (SMTP and HTTP API). */
  readonly mailpit: MailpitEndpoint;
  /** The PostgreSQL container, paused by readiness scenarios. */
  readonly postgresContainer: StartedTestContainer;
  /** The SpiceDB container, paused by readiness scenarios. */
  readonly spiceDbContainer: StartedTestContainer;
  /** The running containers, stopped at the end of the run. */
  readonly containers: readonly StartedTestContainer[];
}
