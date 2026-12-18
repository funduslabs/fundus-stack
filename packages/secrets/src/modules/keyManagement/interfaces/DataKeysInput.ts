import type { DataKeyStore } from "./DataKeyStore.ts";
import type { KeyManagement } from "./KeyManagement.ts";

/** What `createDataKeys` works with. */
export interface DataKeysInput {
  /** Encrypts and decrypts the data keys with the master key. */
  readonly keyManagement: KeyManagement;
  /** Where the wrapped data keys are kept. */
  readonly store: DataKeyStore;
  /** How long an unwrapped key is kept in memory, in milliseconds. */
  readonly cacheTtlMs: number;
}
