import type { IKeyRing } from "./IKeyRing.ts";

/**
 * What `needsReEncryption` checks.
 */
export interface INeedsReEncryptionArgs {
  /** The key ring. */
  readonly keyRing: IKeyRing;
  /** A ciphertext made by `encryptSecret`. */
  readonly ciphertext: string;
}
