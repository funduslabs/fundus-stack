import type { IPseudonymKey } from "./IPseudonymKey.ts";

/** A key that exists already, for `SqlPseudonymKeys.importKey`. */
export interface IImportTenantKeyArgs extends IPseudonymKey {
  /** The 32 bytes of the key. */
  readonly key: Uint8Array;
}
