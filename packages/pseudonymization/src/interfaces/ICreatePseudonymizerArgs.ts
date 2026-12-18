import type { IErasureJournal } from "./IErasureJournal.ts";
import type { IPseudonymKeys } from "./IPseudonymKeys.ts";
import type { IPseudonymTables } from "./IPseudonymTables.ts";

/** What `createPseudonymizer` works with. */
export interface ICreatePseudonymizerArgs {
  /** Schema and prefix of the mapping tables in the product database. */
  readonly tables: IPseudonymTables;
  /** The tenant keys (`createSqlPseudonymKeys`). */
  readonly keys: IPseudonymKeys;
  /** The erasure journal (`createSqlErasureJournal`), outside the product database's backups. */
  readonly journal: IErasureJournal;
  /** The service's slug, the start of its event types, e.g. `mcp-gateway`. */
  readonly slug: string;
  /** Key version of a tenant that has none recorded yet; default 1. */
  readonly initialKeyVersion?: number;
  /**
   * Re-identification approvals closed before this time are refused. Set
   * it to the time of a restore: the backup may lack the record that an
   * approval was already used.
   */
  readonly approvalsValidFrom?: Date;
  /** How long after its approval a request can be used, in milliseconds; default 24 hours. */
  readonly approvalMaxAgeMs?: number;
}
