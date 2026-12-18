import type { ReplaceWrappedKeyInput } from "./ReplaceWrappedKeyInput.ts";
import type { StoredDataKey } from "./StoredDataKey.ts";

/**
 * Where a service keeps its wrapped data keys: a table in its own schema
 * with the primary key (owner, version).
 */
export interface DataKeyStore {
  /** Every key of an owner, in any order. */
  list(owner: string): Promise<readonly StoredDataKey[]>;
  /** Adds a key; does nothing when the owner already has this version (another replica was first). */
  insert(dataKey: StoredDataKey): Promise<void>;
  /** Replaces a wrapped key, only while the row still holds `from`. */
  replace(input: ReplaceWrappedKeyInput): Promise<void>;
  /** Deletes every key of an owner. */
  remove(owner: string): Promise<void>;
}
