import type { DataKeys } from "@fundusstack/secrets";
import type { PseudonymTables } from "./PseudonymTables.ts";

/** What `createSqlPseudonymKeys` works with. */
export interface SqlPseudonymKeysInput {
  /** Schema and prefix of the tables, the same as of the `Pseudonymizer`. */
  readonly tables: PseudonymTables;
  /**
   * The data keys of the service (`createDataKeys`); the data key of a
   * tenant encrypts its pseudonymization keys.
   */
  readonly dataKeys: Pick<DataKeys, "keyRingOf">;
}
