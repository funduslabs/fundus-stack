import type { PseudonymTables } from "./PseudonymTables.ts";

/** What `pseudonymMigrationSql` and `erasureJournalMigrationSql` create. */
export interface PseudonymMigrationInput extends PseudonymTables {
  /** The application role the service serves with; it gets only the rights it needs. */
  readonly applicationRole: string;
}
