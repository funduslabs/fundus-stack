import type { PseudonymKeyInput } from "./PseudonymKeyInput.ts";

/** A key that exists already, for `SqlPseudonymKeys.importKey`. */
export interface ImportPseudonymKeyInput extends PseudonymKeyInput {
  /** The 32 bytes of the key. */
  readonly key: Uint8Array;
}
