import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { decryptSecret } from "./decryptSecret.ts";
import { encryptSecret } from "./encryptSecret.ts";
import type { IDecryptSecret } from "../interfaces/IDecryptSecret.ts";
import type { ISecretError } from "../interfaces/ISecretError.ts";
import { needsReEncryption } from "./needsReEncryption.ts";

/**
 * Rotation step: decrypts a ciphertext with the key it names and encrypts
 * it again with the active key and the same associated data. A ciphertext
 * already under the active key is returned unchanged, so a migration can
 * run it over every row repeatedly and write only what changed.
 *
 * @param input - The key ring, the ciphertext and the associated data it was encrypted with.
 * @returns The ciphertext under the active key, or the error of `needsReEncryption`, `decryptSecret` or `encryptSecret`.
 */
export function reEncryptSecret(input: IDecryptSecret): IResult<string, ISecretError> {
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
