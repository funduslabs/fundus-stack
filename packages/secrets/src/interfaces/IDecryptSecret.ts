import type { IAssociatedData } from "./IAssociatedData.ts";
import type { IKeyRing } from "./IKeyRing.ts";

/**
 * What `decryptSecret` and `reEncryptSecret` work on.
 */
export interface IDecryptSecret {
  /** The key ring; it must still hold the key the ciphertext names. */
  readonly keyRing: IKeyRing;
  /** A ciphertext made by `encryptSecret`. */
  readonly ciphertext: string;
  /** The same associated data it was encrypted with. */
  readonly associatedData: IAssociatedData;
}
