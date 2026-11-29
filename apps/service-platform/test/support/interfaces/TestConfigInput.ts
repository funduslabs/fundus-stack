import type { PostgresEndpoint } from "./PostgresEndpoint.ts";
import type { SpiceDbEndpoint } from "./SpiceDbEndpoint.ts";

/**
 * What the test `fundus.config.yaml` points the service to.
 */
export interface TestConfigInput {
  /** The PostgreSQL of the run. */
  readonly postgres: PostgresEndpoint;
  /** The SpiceDB of the run. */
  readonly spiceDb: SpiceDbEndpoint;
  /** Database of the service; the run's `platform` database when absent. */
  readonly database?: string;
}
