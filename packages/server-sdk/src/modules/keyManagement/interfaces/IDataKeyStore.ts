import type { IReplaceArgs } from "./IReplaceArgs.ts";
import type { IStoredDataKey } from "./IStoredDataKey.ts";

/**
 * Where a service keeps its wrapped data keys: a table in its own schema
 * with the primary key (owner, version).
 */
export interface IDataKeyStore {
  /** Every key of an owner, in any order. */
  list(owner: string): Promise<readonly IStoredDataKey[]>;
  /** Adds a key; does nothing when the owner already has this version (another replica was first). */
  insert(dataKey: IStoredDataKey): Promise<void>;
  /** Replaces a wrapped key, only while the row still holds `from`. */
  replace(input: IReplaceArgs): Promise<void>;
  /** Deletes every key of an owner. */
  remove(owner: string): Promise<void>;
}
