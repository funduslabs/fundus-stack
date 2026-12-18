import type { IDataKeyStore } from "./IDataKeyStore.ts";
import type { IKeyManagement } from "./IKeyManagement.ts";

/** What `createDataKeys` works with. */
export interface ICreateDataKeysArgs {
  /** Encrypts and decrypts the data keys with the master key. */
  readonly keyManagement: IKeyManagement;
  /** Where the wrapped data keys are kept. */
  readonly store: IDataKeyStore;
  /** How long an unwrapped key is kept in memory, in milliseconds. */
  readonly cacheTtlMs: number;
}
