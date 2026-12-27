import type { IPostgresEndpoint } from "./IPostgresEndpoint.ts";
import type { IPostgresRole } from "./IPostgresRole.ts";

/**
 * Input of `postgresUrl`.
 */
export interface IPostgresUrlArgs {
  /** The PostgreSQL of the run. */
  readonly endpoint: Pick<IPostgresEndpoint, "host" | "port" | "database">;
  /** Role to connect as. */
  readonly role: IPostgresRole;
  /** Database; the service's database when absent. */
  readonly database?: string;
}
