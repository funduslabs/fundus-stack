import type { SpiceDbConnection } from "./SpiceDbConnection.ts";

/**
 * The part of the application context the SpiceDB client needs.
 */
export interface SpiceDbContext {
  /** Where SpiceDB is. */
  readonly spiceDb: SpiceDbConnection;
}
