import { decryptSecret } from "./decryptSecret.ts";
import { encryptSecret } from "./encryptSecret.ts";
import type { DecryptSecretInput } from "./interfaces/DecryptSecretInput.ts";
import { needsReEncryption } from "./needsReEncryption.ts";

/**
 * Rotation step: decrypts a ciphertext with the key it names and encrypts
 * it again with the active key and the same associated data. A ciphertext
 * already under the active key is returned unchanged, so a migration can
 * run it over every row repeatedly and write only what changed.
 */
export function reEncryptSecret(input: DecryptSecretInput): string {
  if (!needsReEncryption(input)) {
    decryptSecret(input);
    return input.ciphertext;
  }
  return encryptSecret({
    keyRing: input.keyRing,
    plaintext: decryptSecret(input),
    associatedData: input.associatedData,
  });
}
