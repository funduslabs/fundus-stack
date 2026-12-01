import type { PostgresEndpoint } from "../../interfaces/PostgresEndpoint.ts";
import type { PostgresRole } from "../../interfaces/PostgresRole.ts";

/**
 * Input of `postgresUrl`.
 */
export interface PostgresUrlInput {
  /** The PostgreSQL of the run. */
  readonly endpoint: Pick<PostgresEndpoint, "host" | "port" | "database">;
  /** Role to connect as. */
  readonly role: PostgresRole;
  /** Database; the service's database when absent. */
  readonly database?: string;
}
