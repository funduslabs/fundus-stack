import type { ErasureJournal } from "./ErasureJournal.ts";
import type { PseudonymKeys } from "./PseudonymKeys.ts";
import type { PseudonymTables } from "./PseudonymTables.ts";

/** What `createPseudonymizer` works with. */
export interface PseudonymizerInput {
  /** Schema and prefix of the mapping tables in the product database. */
  readonly tables: PseudonymTables;
  /** The tenant keys (`createSecretPseudonymKeys`). */
  readonly keys: PseudonymKeys;
  /** The erasure journal (`createSqlErasureJournal`), outside the product database's backups. */
  readonly journal: ErasureJournal;
  /** The product's event prefix, e.g. `mcp_gateway`. */
  readonly eventPrefix: string;
  /** The product's event source, e.g. `fundus-mcp-gateway`. */
  readonly source: string;
  /** Key version of a tenant that has none recorded yet; default 1. */
  readonly initialKeyVersion?: number;
}
