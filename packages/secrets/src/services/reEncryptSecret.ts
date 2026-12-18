import { type IResult, ok } from "@fundusstack/core";
import { decryptSecret } from "./decryptSecret.ts";
import { encryptSecret } from "./encryptSecret.ts";
import type { DecryptSecretInput } from "../interfaces/DecryptSecretInput.ts";
import type { SecretError } from "../interfaces/SecretError.ts";
import { needsReEncryption } from "./needsReEncryption.ts";

/**
 * Rotation step: decrypts a ciphertext with the key it names and encrypts
 * it again with the active key and the same associated data. A ciphertext
 * already under the active key is returned unchanged, so a migration can
 * run it over every row repeatedly and write only what changed.
 */
export function reEncryptSecret(input: DecryptSecretInput): IResult<string, SecretError> {
  const needed = needsReEncryption(input);
  if (!needed.isOk) return needed;
  const plaintext = decryptSecret(input);
  if (!plaintext.isOk) return plaintext;
  if (!needed.value) return ok(input.ciphertext);
  return encryptSecret({
    keyRing: input.keyRing,
    plaintext: plaintext.value,
    associatedData: input.associatedData,
  });
}
