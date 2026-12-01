import { parseCiphertext } from "./ciphertextFormat.ts";
import type { NeedsReEncryptionInput } from "./interfaces/NeedsReEncryptionInput.ts";

/**
 * Whether a ciphertext is encrypted with a key other than the active one
 * and should be re-encrypted (`reEncryptSecret`) before that key leaves
 * the ring. Reads only the key id; it does not decrypt.
 */
export function needsReEncryption(input: NeedsReEncryptionInput): boolean {
  return parseCiphertext(input.ciphertext).keyId !== input.keyRing.activeKeyId;
}
