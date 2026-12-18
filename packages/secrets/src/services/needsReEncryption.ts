import { type IError, type IResult, ok } from "@fundusstack/core";
import { parseCiphertext } from "./parseCiphertext.ts";
import type { NeedsReEncryptionInput } from "../interfaces/NeedsReEncryptionInput.ts";

/**
 * Whether a ciphertext is encrypted with a key other than the active one
 * and should be re-encrypted (`reEncryptSecret`) before that key leaves
 * the ring. Reads only the key id; it does not decrypt.
 */
export function needsReEncryption(
  input: NeedsReEncryptionInput,
): IResult<boolean, IError<"secret_decryption_failed">> {
  const parts = parseCiphertext(input.ciphertext);
  return parts.isOk ? ok(parts.value.keyId !== input.keyRing.activeKeyId) : parts;
}
