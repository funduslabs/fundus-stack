import type { PseudonymSql } from "./PseudonymSql.ts";
import type { PseudonymTables } from "./PseudonymTables.ts";

/** Where `createSqlErasureJournal` keeps the journal. */
export interface SqlErasureJournalInput {
  /** Schema and prefix of `<prefix>_erasure` in the journal's own database. */
  readonly tables: PseudonymTables;
  /**
   * Runs work in a transaction of the journal's database with
   * `app.tenant_id` set to the tenant (the table has row-level security).
   */
  inTenantTransaction<T>(tenantId: string, work: (sql: PseudonymSql) => Promise<T>): Promise<T>;
}
