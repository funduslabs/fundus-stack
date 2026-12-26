import { createDecipheriv } from "node:crypto";
import { attemptSync, err, type IResult } from "@fundusstack/platform-sdk/core";
import { authenticatedDataOf } from "./authenticatedDataOf.ts";
import type { IDecryptSecret } from "../interfaces/IDecryptSecret.ts";
import type { ISecretError } from "../interfaces/ISecretError.ts";
import { keyOf } from "./keyOf.ts";
import { parseCiphertext } from "./parseCiphertext.ts";

/**
 * Decrypts a ciphertext made by `encryptSecret` with the key it names,
 * active or older. Fails with `encryption_key_unknown` when
 * the key ring no longer holds that key, `secret_decryption_failed` when
 * the ciphertext was changed or the associated data differs.
 *
 * @param input - The key ring, the ciphertext and the associated data it was encrypted with.
 * @returns The plaintext, or `encryption_key_unknown` or `secret_decryption_failed`.
 */
export function decryptSecret(input: IDecryptSecret): IResult<string, ISecretError> {
  const parts = parseCiphertext(input.ciphertext);
  if (!parts.isOk) return parts;
  const aad = authenticatedDataOf(parts.value.keyId, input.associatedData);
  if (!aad.isOk) return aad;
  const key = keyOf(input.keyRing, parts.value.keyId);
  if (!key.isOk) return key;
  if (key.value === undefined) {
    return err({
      code: "encryption_key_unknown",
      detail: `The key ring holds no key "${parts.value.keyId}".`,
    });
  }
  const { iv, tag, encrypted } = parts.value;
  const keyBytes = key.value;
  const plaintext = attemptSync(() => {
    const decipher = createDecipheriv("aes-256-gcm", keyBytes, iv);
    decipher.setAAD(aad.value);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
  });
  if (plaintext.isOk) return plaintext;
  return err({
    code: "secret_decryption_failed",
    detail: "The secret cannot be decrypted: it was changed or belongs to another record.",
    cause: plaintext.error,
  });
}
