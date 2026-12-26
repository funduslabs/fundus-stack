import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parseCiphertext } from "./parseCiphertext.ts";
import type { INeedsReEncryptionArgs } from "../interfaces/INeedsReEncryptionArgs.ts";

/**
 * Whether a ciphertext is encrypted with a key other than the active one
 * and should be re-encrypted (`reEncryptSecret`) before that key leaves
 * the ring. Reads only the key id; it does not decrypt.
 *
 * @param input - The key ring and the ciphertext to check.
 * @returns `true` when the key id is not the active one, or `secret_decryption_failed` for a malformed ciphertext.
 */
export function needsReEncryption(
  input: INeedsReEncryptionArgs,
): IResult<boolean, IError<"secret_decryption_failed">> {
  const parts = parseCiphertext(input.ciphertext);
  return parts.isOk ? ok(parts.value.keyId !== input.keyRing.activeKeyId) : parts;
}
