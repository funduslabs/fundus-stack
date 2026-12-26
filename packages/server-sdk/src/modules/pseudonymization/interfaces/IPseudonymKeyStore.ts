import type { IDataKeys } from "../../keyManagement/interfaces/IDataKeys.ts";
import type { IPseudonymTables } from "./IPseudonymTables.ts";

/** What `createSqlPseudonymKeys` works with. */
export interface IPseudonymKeyStore {
  /** Schema and prefix of the tables, the same as of the `Pseudonymizer`. */
  readonly tables: IPseudonymTables;
  /**
   * The data keys of the service (`createDataKeys`); the data key of a
   * tenant encrypts its pseudonymization keys.
   */
  readonly dataKeys: Pick<IDataKeys, "keyRingOf">;
}
