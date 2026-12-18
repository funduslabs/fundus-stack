import type { IPseudonymTables } from "./IPseudonymTables.ts";

/** What the migration SQL functions of this package create. */
export interface IPseudonymMigration extends IPseudonymTables {
  /** The application role the service serves with; it gets only the rights it needs. */
  readonly applicationRole: string;
}
