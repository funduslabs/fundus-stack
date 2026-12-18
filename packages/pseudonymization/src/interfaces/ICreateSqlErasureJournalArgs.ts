import type { IPseudonymSql } from "./IPseudonymSql.ts";
import type { IPseudonymTables } from "./IPseudonymTables.ts";

/** Where `createSqlErasureJournal` keeps the journal. */
export interface ICreateSqlErasureJournalArgs {
  /** Schema and prefix of `<prefix>_erasure` in the journal's own database. */
  readonly tables: IPseudonymTables;
  /**
   * Runs work in a transaction of the journal's database with
   * `app.tenant_id` set to the tenant (the table has row-level security).
   */
  inTenantTransaction<TValue>(
    tenantId: string,
    work: (sql: IPseudonymSql) => Promise<TValue>,
  ): Promise<TValue>;
}
