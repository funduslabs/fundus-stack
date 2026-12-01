import type { AssociatedData } from "./AssociatedData.ts";
import type { KeyRing } from "./KeyRing.ts";

/**
 * What `encryptSecret` encrypts.
 */
export interface EncryptSecretInput {
  /** The key ring; its active key encrypts. */
  readonly keyRing: KeyRing;
  /** The plain secret. */
  readonly plaintext: string;
  /** What the ciphertext is bound to; at least one entry. */
  readonly associatedData: AssociatedData;
}
