import type { ContainerImageInput } from "./ContainerImageInput.ts";

/**
 * Input of `startPostgres`.
 */
export interface PostgresInput extends ContainerImageInput {
  /** Name of the service's database, e.g. `platform`; it also names the roles. */
  readonly database: string;
  /** `max_connections` of the server, for several services sharing it; PostgreSQL's default (100) when absent. */
  readonly maxConnections?: number;
}
