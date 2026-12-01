import type { AssociatedData } from "./AssociatedData.ts";
import type { KeyRing } from "./KeyRing.ts";

/**
 * What `decryptSecret` and `reEncryptSecret` work on.
 */
export interface DecryptSecretInput {
  /** The key ring; it must still hold the key the ciphertext names. */
  readonly keyRing: KeyRing;
  /** A ciphertext made by `encryptSecret`. */
  readonly ciphertext: string;
  /** The same associated data it was encrypted with. */
  readonly associatedData: AssociatedData;
}
