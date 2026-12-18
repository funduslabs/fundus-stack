import type { IAssociatedData } from "./IAssociatedData.ts";
import type { IKeyRing } from "./IKeyRing.ts";

/**
 * What `encryptSecret` encrypts.
 */
export interface IEncryptSecretArgs {
  /** The key ring; its active key encrypts. */
  readonly keyRing: IKeyRing;
  /** The plain secret. */
  readonly plaintext: string;
  /** What the ciphertext is bound to; at least one entry. */
  readonly associatedData: IAssociatedData;
}
