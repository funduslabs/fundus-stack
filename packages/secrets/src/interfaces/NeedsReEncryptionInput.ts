import type { KeyRing } from "./KeyRing.ts";

/**
 * What `needsReEncryption` checks.
 */
export interface NeedsReEncryptionInput {
  /** The key ring. */
  readonly keyRing: KeyRing;
  /** A ciphertext made by `encryptSecret`. */
  readonly ciphertext: string;
}
