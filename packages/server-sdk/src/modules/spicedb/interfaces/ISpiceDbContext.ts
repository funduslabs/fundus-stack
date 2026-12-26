import type { ISpiceDbConnection } from "./ISpiceDbConnection.ts";

/**
 * The part of the application context the SpiceDB client needs.
 */
export interface ISpiceDbContext {
  /** Where SpiceDB is. */
  readonly spiceDb: ISpiceDbConnection;
}
